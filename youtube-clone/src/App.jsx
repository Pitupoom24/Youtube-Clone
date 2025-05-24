import { BrowserRouter, Routes, Route } from "react-router-dom"
import MainLayout from "./layout/MainLayout"
import SearchPage from "./layout/Search/SearchPage"
import Register from "./layout/Register/Register"
import Login from "./layout/Login/Login"
import User from "./layout/User/User"
function App() {



  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<MainLayout/>}/>
        <Route path='/results' element={<SearchPage></SearchPage>}/>
        <Route path='/register' element={<Register></Register>}/>
        <Route path='/login' element={<Login></Login>}/>
        <Route path='/user' element={<User></User>}/></Routes>
    </BrowserRouter>
  )
}

export default App
