-- Datos de ejemplo. Ejecutar después de schema.sql.
-- Deja un chat con id = 1 listo para abrir en /chats/1.

INSERT INTO empresas (nombre) VALUES ('Authcode Demo');

INSERT INTO chats (empresa_id, nombre, telefono)
VALUES (1, 'María Fernández', '+504 9988-7766');

INSERT INTO mensajes (chat_id, contenido, direccion, created_at) VALUES
  (1, 'Hola, buenas tardes. Quisiera saber el precio del plan básico.', 'entrante', now() - interval '3 hours'),
  (1, '¡Hola María! Con gusto. El plan básico tiene un costo de L. 850/mes e incluye hasta 500 conversaciones.', 'saliente', now() - interval '2 hours 50 minutes'),
  (1, '¿Incluye soporte técnico?', 'entrante', now() - interval '2 hours 40 minutes'),
  (1, 'Sí, incluye soporte 24/7 vía chat y correo, sin costo adicional.', 'saliente', now() - interval '2 hours 38 minutes'),
  (1, 'Perfecto, ¿cómo puedo suscribirme?', 'entrante', now() - interval '15 minutes');
