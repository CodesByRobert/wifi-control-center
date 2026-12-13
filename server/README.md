# Servicio local

El servicio Python se incorporará en una etapa posterior, después de validar la PWA autónoma.

Requisitos de la primera implementación:
- Escuchar solo en loopback por defecto.
- Servir la PWA desde el mismo origen.
- Exponer un endpoint de salud y otro de capacidades.
- Limitar tamaño de solicitudes y validar Host/Origin.
- No implementar escrituras en el router.
- No transmitir credenciales por HTTP.
- No asumir que a-Shell mantiene el proceso activo en segundo plano.

No guardar aquí archivos de sesión, cookies, tokens, contraseñas ni estados reales de la red.
