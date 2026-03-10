import http from './http'

export const fetchRecipes = async (params = {}) => {
  const { data } = await http.get('/recipes', { params })
  return data
}

export const fetchRecipe = async (id) => {
  const { data } = await http.get(`/recipes/${id}`)
  return data
}
