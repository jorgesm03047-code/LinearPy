# LinearPy

**[Abrir LinearPy →](https://linearpy.jorgesm03047.workers.dev)**

**Explora el álgebra lineal paso a paso.** LinearPy es un laboratorio web interactivo para visualizar conceptos, resolver ejercicios y entender el razonamiento que conecta cada operación.

[Ver condiciones de uso](TERMINOS-DE-USO.md)

![Editor de LinearPy en PC](docs/previews/desktop.jpg)

[Ver la experiencia móvil](docs/previews/mobile.png)

## Empieza un ejercicio

En la portada, elige **Probar un sistema de ecuaciones** para abrir el editor de sistemas o **Explorar temas** para ir a las cuatro unidades. También puedes mover el control de la demostración para ver cómo una transformación cambia el cuadrado.

- **Vectores:** normas, productos, ángulos, rectas, planos y una escena 3D que puedes explorar con ratón, tacto o teclado.
- **Espacios vectoriales:** comprueba si un vector es combinación lineal de otros y calcula una base y la dimensión del subespacio generado. Con **Gram–Schmidt** puedes construir una base ortogonal y normalizarla para obtener una base ortonormal.
- **Transformaciones lineales:** calcula núcleo, imagen, rango y nulidad. Explora rotaciones, escalas, cizallamientos y reflexiones en 2D, cambia las coordenadas de un vector y la matriz de una transformación entre dos bases de dimensión 2 o 3, o rota y escala una imagen de ejemplo o de tu dispositivo.
- **Valores y vectores propios:** explora el polinomio característico, los espacios propios y la diagonalización exacta cuando el motor puede calcularla. En **Explora PageRank**, cambia las conexiones entre cuatro páginas y observa sus puntuaciones en cada iteración.
- **Herramientas:** resuelve sistemas lineales, comprueba la independencia lineal y calcula determinantes, inversas y reducciones de Gauss–Jordan. El resultado distingue solución única, conjunto vacío e infinitas soluciones e indica cuándo los parámetros pueden tomar cualquier valor real.
- **Biblioteca:** recursos audiovisuales organizados por tema.

El botón **Zoom** en la barra superior amplía el texto y las fórmulas hasta el 200 %. Incluye controles para aumentar, reducir y restablecer el tamaño, y guarda la última elección en el navegador. Los editores aceptan fracciones exactas y pegado de celdas desde una hoja de cálculo.

## Comparte y continúa

Los ejercicios se pueden compartir mediante un enlace o un código QR. Los borradores se guardan en el almacenamiento local del navegador; no hay cuentas de estudiantes ni una base de datos que recoja sus ejercicios.

El botón **Descargar PDF** guarda los datos actuales, el resultado y el procedimiento completo, incluidos los pasos cerrados en pantalla. El documento contiene un enlace para volver al ejercicio. Puedes descargarlo o abrirlo en el visor de tu navegador para compartirlo desde el móvil. Las ecuaciones de varios renglones conservan la alineación de los signos de igualdad en el PDF. La escena 3D se consulta mediante el enlace interactivo. Los enlaces de la práctica con imágenes guardan ángulo y escala. Las imágenes cargadas desde tu dispositivo se procesan localmente y el enlace abre la imagen de ejemplo.

## Precisión

El motor conserva fracciones exactas y ciertos radicales. Cuando una operación usa aproximaciones —como algunos ángulos, representaciones geométricas o raíces de polinomios— la interfaz las identifica. PageRank calcula cada iteración con fracciones exactas y muestra los porcentajes redondeados. La diagonalización exacta se limita a casos con autovalores racionales calculables por el motor; alcanzar un límite de búsqueda no demuestra que una raíz sea irracional.

## Condiciones de uso e identidad visual

LinearPy es un proyecto educativo independiente. Las imágenes de BUAP y FCC se incluyen solo como referencia visual del contexto académico: el sitio no representa a esas instituciones ni implica su afiliación, aval o respaldo. Las marcas y logotipos pertenecen a sus titulares. Este aviso no sustituye las autorizaciones que pudieran requerirse para usar la identidad gráfica institucional; consulta el [Manual de Identidad Gráfica de BUAP](https://comunicacion.buap.mx/sites/default/files/IdentidadGrafica/manual-identidad-buap.pdf). Los resultados son material de apoyo y conviene verificarlos antes de usarlos en una entrega.

Lee las [condiciones breves de uso](TERMINOS-DE-USO.md).

## Proyecto

LinearPy fue creado por Jorge David Santos Marquez. El código y la documentación propios se ofrecen bajo la [Licencia de uso público no comercial](LICENSE): puedes usarlos, modificarlos y compartirlos con atribución para fines no comerciales. El uso comercial requiere autorización previa y por escrito. Las dependencias, marcas y logotipos de terceros no forman parte de esta licencia.

Para ejecutar una copia de desarrollo se requiere Node.js 24 o superior:

```bash
npm ci
npm run dev
```

El comando `npm run build` genera el sitio en `dist`. Las comprobaciones del proyecto están disponibles con `npm test`, `npm run format:check` y `npm run check:comments`.
