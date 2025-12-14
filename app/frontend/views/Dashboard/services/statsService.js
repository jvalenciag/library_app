import api from '../../../services/api'

export const statsService = {
  async get() {
    const res = await api.get('/stats')
    return res.data.stats
  },
}

export default statsService
