import { configureStore } from '@reduxjs/toolkit'
import discoverReducer from './discoverSlice'

export const store = configureStore({
  reducer: { discover: discoverReducer },
})
