# Capacidades y límites conocidos

Este documento evita prometer funciones que la plataforma no puede realizar.

## Safari en iOS, modo autónomo

Puede:
- Renderizar la PWA y su navegación.
- Guardar datos de inventario local mediante almacenamiento web compatible.
- Permitir crear y editar alias, categorías y notas.
- Mostrar historial guardado localmente.
- Ejecutar solicitudes web permitidas por el navegador y medir tiempos de respuesta de destinos compatibles.

No debe asumirse que puede:
- Leer el SSID o la contraseña Wi-Fi del sistema.
- Leer la tabla ARP del iPhone.
- Realizar escaneo arbitrario de puertos o subredes.
- Ejecutar mDNS/SSDP de forma general.
- Consultar directamente la tabla DHCP del router.
- Mantener procesos de fondo persistentes.

## Servicio Python local en iOS

Las capacidades reales dependen del entorno de ejecución, permisos, ciclo de vida de iOS y bibliotecas disponibles. Deben probarse antes de habilitar descubrimiento o monitoreo.

## Router

La compatibilidad con un modelo de router no implica que todas sus funciones estén disponibles. Cualquier lectura requiere una interfaz documentada o acceso autorizado y verificable.

## Etiquetas de estado

- Disponible: implementado y probado.
- Parcial: funciona con limitaciones documentadas.
- Requiere servicio local: no lo puede realizar la PWA autónoma.
- No verificado: aún no existe prueba suficiente.
- No compatible: la plataforma no ofrece el mecanismo necesario.

## Regla

Si no existe una fuente real, mostrar “Sin datos” o “No disponible”. Nunca rellenar tarjetas con cifras o dispositivos ficticios.
