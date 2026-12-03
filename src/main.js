import { createApp } from 'vue'
import App from './App.vue'
import { reveal, spotlight } from './directives'
import './style.css'

createApp(App)
  .directive('reveal', reveal)
  .directive('spotlight', spotlight)
  .mount('#app')
