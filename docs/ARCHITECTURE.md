# Arquitectura inicial

## Objetivo

Separar la aplicación en una PWA autónoma y un servicio local opcional. La PWA debe seguir siendo útil aunque el servicio local no esté disponible.

## Capas

### 1. PWA (cliente)

- HTML, CSS y JavaScript modular.
- Navegación interna entre Inicio, Dispositivos, Mi WiFi, Seguridad y Más.
- IndexedDB como almacenamiento persistente principal del inventario e historial.
- Service Worker para recursos estáticos y uso offline limitado.
- No asumir que Safari puede descubrir la LAN, leer el SSID o consultar información privada del router.

### 2. Servicio local (opcional)

- Python y API HTTP local.
- Servirá la PWA y expondrá endpoints de diagnóstico y capacidades.
- Debe anunciar explícitamente qué funciones soporta.
- Debe validar entradas, origen, host y tamaño de solicitudes.
- No debe exponer administración remota ni operaciones de escritura al router en la primera versión.

### 3. Adaptadores

Los adaptadores se implementan por separado y declaran sus capacidades. Un adaptador no puede marcar una función como disponible hasta que exista una prueba real y reproducible.

Adaptadores previstos:
- Diagnóstico de conectividad.
- Descubrimiento LAN.
- Inventario de dispositivos.
- Información del router.
- Estadísticas.
- Red de invitados.
- Seguridad y control de acceso.

## Modelo de datos

Un dispositivo debe distinguir identidad, observaciones y datos introducidos manualmente.

Campos previstos:
- id estable local.
- name / hostname observado.
- alias manual.
- category manual o inferida.
- ip y mac, si existen.
- manufacturer, si es identificable.
- connection_state: online, offline o unknown.
- confidence.
- source.
- first_seen y last_seen.

No declarar un dispositivo desconectado por una única prueba fallida. Una MAC local/aleatorizada no prueba fabricante.

## Origen y calidad de datos

Cada valor debe tener procedencia: live, last_test, manual, unavailable, unsupported o unverified. Los datos históricos no deben presentarse como estado actual.

## Seguridad

- No guardar secretos en el repositorio.
- No transmitir credenciales por HTTP sin cifrar.
- No aceptar certificados TLS arbitrarios.
- No usar CORS abierto por defecto.
- No habilitar escrituras al router en la primera versión.
- Mantener los datos de inventario locales al dispositivo.
