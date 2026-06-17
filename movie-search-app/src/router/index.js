import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import MovieDetail from '../views/MovieDetail.vue'
import Player from '../views/Player.vue'
import SearchFilter from '../views/SearchFilter.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/movie/:id',
    name: 'MovieDetail',
    component: MovieDetail
  },
  {
    path: '/play/:episodeId',
    name: 'Player',
    component: Player
  },
  {
    path: '/search',
    name: 'SearchFilter',
    component: SearchFilter
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
