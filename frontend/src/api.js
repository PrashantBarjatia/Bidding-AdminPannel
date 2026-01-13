import axios from 'axios'

const API = axios.create({
baseURL: 'http://localhost:5000/api'
})


API.interceptors.request.use((config) => {
const token = localStorage.getItem('auth_token')
if (token) config.headers.Authorization = `Bearer ${token}`
return config
})

export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);

  const { data } = await API.post("/upload/image", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return data.url; // S3 URL
};

export default API