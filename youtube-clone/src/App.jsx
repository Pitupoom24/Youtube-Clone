import { BrowserRouter, Routes, Route } from "react-router-dom"
import MainLayout from "./layout/MainLayout"
import SearchPage from "./layout/Search/SearchPage"

function App() {


  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<MainLayout/>}/>
        <Route path='/results' element={<SearchPage></SearchPage>}/>

      </Routes>
    </BrowserRouter>
  )
}

export default App
