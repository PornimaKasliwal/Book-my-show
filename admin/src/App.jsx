import React from 'react'
import Home from './pages/Home'
import { Route, Routes } from 'react-router-dom'

const App = () => {
  return <>
   
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='*' element={<h1>Page Not Found</h1>} />
        </Routes>
      
  </>
}

export default App