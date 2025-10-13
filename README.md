# colombia-worktime-api
API to calculate business dates and times in Colombia, considering holidays, business hours, and timezone conversion.

---

Este proyecto utiliza [NestJS](https://nestjs.com/) como framework principal y está preparado para ejecutarse tanto en entorno local como en AWS Lambda. Además, hace uso de variables de entorno para su configuración dinámica.

---

## 🧰 **Requisitos previos**

Antes de comenzar, asegúrate de tener instalado lo siguiente en tu máquina:

* [Node.js](https://nodejs.org/) v20 o superior
* [npm](https://www.npmjs.com/) v8 o superior

---

## ⚙️ **Configuración inicial**

1. **Clona el repositorio**:

   ```bash
   git clone https://github.com/Echendi/colombia-worktime-api.git
   cd colombia-worktime-api
   ```

2. **Instala las dependencias**:

   ```bash
   npm install
   ```

3. **Configura las variables de entorno**:

   Crea un archivo llamado `.env` en la raíz del proyecto y agrega lo siguiente:

   ```env
   WORKING_DAYS_SOURCE_URL=https://content.capta.co/Recruitment/WorkingDays.json
   IS_OFFLINE=true
   PORT=9001
   ```

---

## 🧪 **Ejecución en entorno local**

Para correr el proyecto en modo local :

```bash
npm run start:dev
```

Luego, abre en tu navegador:

```
http://localhost:9001
```

La aplicación se levantará utilizando el puerto definido en el archivo `.env`.

---


## 📝 **Scripts útiles**

* `npm run start` → Ejecuta la app en modo producción local.
* `npm run start:dev` → Ejecuta en modo desarrollo con hot-reload.
* `npm run build` → Compila el proyecto a JavaScript.
* `npm run cdk:deploy` → Despliega el proyecto usando AWS CDK.
* `npm run cdk:destroy` → Elimina la infraestructura creada en AWS.

---

## 🧠 **Notas adicionales**

* Si `IS_OFFLINE=true`, el proyecto usa `main.ts` para levantar un servidor local con Express.
* Si se ejecuta en AWS Lambda, el punto de entrada es `lambda.ts`, utilizando [`@vendia/serverless-express`](https://github.com/vendia/serverless-express).

---

## ✨ **Autor**

* **Nombre:** Nicolás David Fajardo Acuña
* **Rol:** Ingeniero de Sistemas
* 📧 Contacto: *nidafa2611@gmail.com*

---

