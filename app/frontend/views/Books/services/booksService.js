import api from '../../../services/api'

export const booksService = {
  async getAll(query = '') {
    const res = await api.get('/books', { params: query ? { query } : {} })
    return res.data.books || []
  },

  async create(book) {
    const res = await api.post('/books', { book })
    return res.data
  },

  async update(id, book) {
    const res = await api.put(`/books/${id}`, { book })
    return res.data
  },

  async delete(id) {
    await api.delete(`/books/${id}`)
  },
}

export default booksService
