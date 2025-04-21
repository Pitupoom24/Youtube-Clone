import { BrowserRouter, Routes, Route } from "react-router-dom"
import MainLayout from "./layout/MainLayout"
import SearchPage from "./layout/Search/SearchPage"
import Register from "./layout/Register/Register"
import Login from "./layout/Login/Login"

function App() {


  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<MainLayout/>}/>
        <Route path='/results' element={<SearchPage></SearchPage>}/>
        <Route path='/register' element={<Register></Register>}/>
        <Route path='/login' element={<Login></Login>}/>

      </Routes>
    </BrowserRouter>
  )
}

export default App
