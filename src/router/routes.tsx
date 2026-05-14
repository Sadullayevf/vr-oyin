import { createBrowserRouter } from 'react-router-dom'
import { GamePage } from '../pages/GamePage'
import { HomePage } from '../pages/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage'

export const appRouter = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/games/:slug',
    element: <GamePage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])
