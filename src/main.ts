import { createApp } from 'vue'

import App from './App.vue'
import './assets/styles.css'
import router from './router'

// TODO:
// 1) Implementar selector de stocks por mercado
//  Esto implica implemetentar EP para listar mercados y agregar filtro a ep de listar stocks
// 2) Implementar Grafico general overview para vista de detalle de stock
//    - Esto implica conectar ep para obtener datos de /api/v1/stocks/:stockID/register/tendency
//    - Encontrar componente o libreria cheverrre para graficar
// 3) Implementar grafico historico de registros de un stock
//    - Esto implica conectar ep para /api/v1/stocks/:stockID/registers/last
//    - Encontrar componente o libreria cheverrre para graficar
// 4) Mejorar seccion de detalle de stock recommendaciones
//
// 5) Considerar posibilidad de implementar pequena libreria de toast para guardar o eliminar stocks
//
// 6) Agregar nombre y apellido a las vistas del usuario si aplica.

const app = createApp(App)
app.use(router)
app.mount('#app')
