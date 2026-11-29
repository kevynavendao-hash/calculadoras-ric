# Firma de la app Android

`calculadoras-ric.p12` es el almacén de claves (PKCS12) con el que se firma el APK. La clave privada está cifrada con AES-256 y una contraseña aleatoria de 32 caracteres que **no** está en este repositorio: GitHub Actions la recibe desde el secreto `ANDROID_KEY_PASSWORD`.

Siempre hay que firmar con esta misma clave. Si cambia, Android no deja instalar la versión nueva encima de la anterior y habría que desinstalar la app, lo que borra los datos guardados en el teléfono.
