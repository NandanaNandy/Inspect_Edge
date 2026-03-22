import axios from 'axios'

const API = axios.create({ baseURL: '/api' })

export const gateAPI = {
  ping:      ()      => API.get('/gate/ping'),
  initYard:  ()      => API.post('/gate/init-yard'),
  checkIn:   (form)  => API.post('/gate/checkin', form, { headers: { 'Content-Type': 'multipart/form-data' } }),
  entries:   ()      => API.get('/gate/entries'),
  cleared:   ()      => API.get('/gate/entries/cleared'),
}

export const containerAPI = {
  all:      ()   => API.get('/containers'),
  stats:    ()   => API.get('/containers/stats'),
  byId:     (id) => API.get(`/containers/${id}`),
  byNumber: (n)  => API.get(`/containers/number/${n}`),
  byStatus: (s)  => API.get(`/containers/status/${s}`),
  checkout: (id) => API.put(`/containers/${id}/checkout`),
}

export const yardAPI = {
  stats:     ()      => API.get('/yard/stats'),
  slots:     ()      => API.get('/yard/slots'),
  occupied:  ()      => API.get('/yard/slots/occupied'),
  available: ()      => API.get('/yard/slots/available'),
  byBlock:   (block) => API.get(`/yard/block/${block}`),
}
