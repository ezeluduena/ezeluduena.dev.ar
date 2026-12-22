---
title: 'SOL3: Odoo llave en mano para organizaciones de la economía solidaria'
date: '2025-11-25'
description: 'SOL3 Odoo es una imagen de Docker de Odoo 19 Community Edition pensada para que la utilicen cooperativas, ONGs y organizaciones de la economía popular. La imagen cuenta con distintos módulos que se suelen utilizar en este tipo de organizaciones.'
comment_section_title: 'SOL3 Odoo: a turnkey Odoo image for solidarity economy organizations'
---

El programa [**SOL3**](https://mueve.org.ar/sol3) (Soluciones Solidarias de Software Libre) de la [Fundación Mueve](https://mueve.org.ar) consiste en el desarrollo de una [imagen Docker de Odoo 19 Community](https://github.com/Mueve-TEC/soltec-odoo/tree/19.0) que promueve el software libre de gestión en organizaciones sociales y de la economía popular.

<https://www.youtube.com/watch?v=HDkh1kCgNbk>

Como desarrollador de software en la Fundación, mi participación en este proyecto consiste principalmente en el análisis funcional y la programación de los módulos propios de la Fundación que se encuentran en la imagen. Entre ellos están:

- [**Payment Sipago**](/blog/es/payment-sipago): integración de la pasarela de pagos del Banco Credicoop.
- [**Ajuste por inflación**](/blog/es/inflation-adjustment): automatización de los asientos de ajuste por inflación al cierre fiscal.
- [**Odoo Union**](/blog/es/odoo-union): módulos para la gestión de sindicatos.

## El problema

Instalar Odoo en una organización que no tiene un área de sistemas es un proyecto en sí mismo: hay que sumar la localización argentina, elegir módulos de distintos repositorios, resolver dependencias y repetir todo de la misma forma en cada servidor.

## La solución

Una sola imagen que reúne módulos de once repositorios:

- **Localización argentina**, basada en la de ADHOC, incluida la lectura de facturas mediante OCR.
- **Módulos de Mueve** para [sindicatos](/blog/es/odoo-union), [cobros con Sipago](/blog/es/payment-sipago), [ajuste por inflación](/blog/es/inflation-adjustment) y ajustes del sitio web.
- **Módulos de la comunidad** (OCA y Odoo Mates) para conciliación y extractos bancarios, membresías, reportes y mesa de ayuda.

## Qué permite gestionar

Con los módulos de Odoo, una organización puede ir sumando lo que necesita:

- **Facturación y contabilidad:** facturas electrónicas con ARCA, gastos de proveedores, conciliaciones bancarias, libro mayor y plan de cuentas propio.
- **Ventas:** punto de venta, presupuestos, pedidos y tienda web con distintos medios de pago electrónicos.
- **Inventario:** stock en varios depósitos, actualización de precios por importación y alertas de reabastecimiento.

## Mis aportes al código

### Facturación electrónica con ARCA

La [localización argentina](https://github.com/Mueve-TEC/odoo-argentina/tree/19.0) de la imagen parte de los desarrollos de [Ingeniería ADHOC](https://github.com/ingadhoc). Sobre los módulos de facturación electrónica y punto de venta hice correcciones y mejoras:

- **Comprobantes rechazados por ARCA.** Corregí errores en el pedido de autorización: fechas de los servicios, comprobantes con varias alícuotas de IVA y ventas del punto de venta que se enviaban con importes en cero.
- **Condición de IVA del receptor.** Se valida y se envía como exige la RG 5616, con un mensaje claro cuando falta.
- **Controles antes de autorizar.** Un CAE no se puede deshacer, así que antes de pedirlo se comprueba que la numeración de Odoo coincida con la de ARCA.
- **Punto de venta.** Se respeta la configuración de facturar por defecto y las devoluciones quedan vinculadas a su factura electrónica.
- **Diagnóstico.** Los rechazos de ARCA quedan registrados para poder revisarlos.

Estos cambios se apoyan en tests que simulan las respuestas de ARCA: los tres módulos de facturación suman **50 tests**.

### Ajuste por inflación

Desarrollé el [módulo](/blog/es/inflation-adjustment) para Odoo 16 y lo porté hasta Odoo 19. Genera el asiento que se hace al cierre del ejercicio, con una vista previa antes de contabilizar.

### Sindicatos y cobros online

En [Odoo Union](/blog/es/odoo-union) escribí la mayor parte del código, y [Payment Sipago](/blog/es/payment-sipago) lo desarrollé desde cero.

## Funcionalidades de la imagen

- **Versiones controladas.** Cada repositorio entra como submódulo de git, así que se sabe qué revisión de cada uno se usó.
- **Armado automático de los módulos.** Un script detecta cada módulo de Odoo por su archivo `__manifest__.py`, sin importar cómo esté organizado el repositorio, avisa si dos tienen el mismo nombre y elimina los que ya no existen.
- **Imagen limpia.** La documentación y los archivos de configuración de desarrollo quedan afuera.
- **Actualización selectiva.** Los módulos propios se pueden actualizar con un script, sin mover los de terceros.

## Cómo probarla

### Con la imagen publicada

La forma más rápida es partir de la [imagen publicada](https://hub.docker.com/r/muevetec/soltec-odoo), sin clonar el repositorio. Hacen falta cuatro archivos en la misma carpeta.

`Dockerfile`:

```dockerfile
FROM muevetec/soltec-odoo:19.0.12-dev

COPY odoo.conf /etc/odoo/odoo.conf

# Acá se pueden sumar módulos propios:
# COPY --chown=odoo:odoo ./mis-modulos /mnt/extra-addons/
```

Este archivo define la contraseña del administrador de bases de datos, que conviene cambiar siempre:

```ini
[options]
addons_path = /mnt/extra-addons,/usr/lib/python3/dist-packages/odoo/addons
data_dir = /var/lib/odoo
admin_passwd = cambiar-por-una-clave-segura
```

`docker-compose.yml`:

```yaml
services:
  web:
    build: .
    depends_on:
      - db
    ports:
      - '8069:8069'
    environment:
      - HOST=db
      - USER=odoo
      - PASSWORD_FILE=/run/secrets/postgresql_password
    volumes:
      - odoo-data:/var/lib/odoo
    secrets:
      - postgresql_password

  db:
    image: postgres:16
    environment:
      - POSTGRES_DB=postgres
      - POSTGRES_USER=odoo
      - POSTGRES_PASSWORD_FILE=/run/secrets/postgresql_password
      - PGDATA=/var/lib/postgresql/data/pgdata
    volumes:
      - db-data:/var/lib/postgresql/data/pgdata
    secrets:
      - postgresql_password

volumes:
  odoo-data:
  db-data:

secrets:
  postgresql_password:
    file: ./odoo_pg_pass
```

Por último, un archivo `odoo_pg_pass` con la contraseña de PostgreSQL, y se levanta todo:

```bash
echo 'cambiar-por-una-clave-segura' > odoo_pg_pass
docker compose up -d --build
```

Odoo queda disponible en `http://localhost:8069`.

### Construirla desde el código

```bash
git clone --recursive -b 19.0 https://github.com/Mueve-TEC/soltec-odoo.git
cd soltec-odoo
./build.sh
cd testing
docker compose up -d
```

El último paso levanta Odoo y PostgreSQL, con datos persistentes y la contraseña de la base cargada como _secret_. Antes de correrlo, conviene revisar en `docker-compose.yml` que la versión de la imagen coincida con la que se construyó.

## Links

**[Repositorio de la imagen](https://github.com/Mueve-TEC/soltec-odoo/tree/19.0)**

**[Imagen en Docker Hub](https://hub.docker.com/r/muevetec/soltec-odoo)**

**[Programa SOL3](https://mueve.org.ar/sol3)**
