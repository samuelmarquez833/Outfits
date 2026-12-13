1. Express + DB
1.1 Instalar express y arrancar server/index.mjs → localhost:4000/health muestra ok
1.2 Copiar la DATABASE_URL de Supabase a un .env → el archivo existe
1.3 Leer el .env con dotenv → la URL sale en consola
1.4 Conectar con pg y hacer select 1 → sale el resultado, sin error
1.5 Meter el select 1 en /health → el navegador dice ok y que la DB contestó
2. API, función por función

Empieza por prendas y luego repite el patrón con categorías y outfits.

2.1 GET /prendas (listar) → ves la lista en el navegador
2.2 POST /prendas (crear) → la creas con Postman y aparece en la lista
2.3 PUT /prendas/:id (editar) → el cambio se ve en la lista
2.4 DELETE /prendas/:id (borrar) → desaparece de la lista
2.5 Validar lo que llega → un dato inválido devuelve 400
2.6 Lo mismo para categorías
2.7 Lo mismo para outfits
3. Login con cookies
3.1 Ruta POST /login que compara la contraseña → la correcta entra y la incorrecta da 401
3.2 Si entra, mandar una cookie → la ves en el navegador (DevTools → Application)
3.3 Que todas las rutas exijan la cookie → sin cookie, 401
3.4 Probar desde otro dispositivo → tu hermano entra
4. Fotos
4.1 Ruta para subir una imagen a la columna bytea → se guarda en la DB
4.2 Ruta para ver la imagen → la ves en el navegador
4.3 Protegerla con la cookie → sin sesión, rechazada
5. Conectar el front
5.1 Que el front pida los datos a tu API y no a Supabase → la app funciona igual que antes