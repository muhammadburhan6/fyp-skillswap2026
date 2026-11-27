import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../lib/api'

export const loadRequests = createAsyncThunk('discover/loadRequests', async () => {
  const data = await api.getMatchRequests()
  return data.requests || []
})

export const loadMatches = createAsyncThunk(
  'discover/loadMatches',
  async ({ query, limit }) => {
    const data = await api.discoverMatches(query || undefined, limit)
    const matches = data.matches || []
    const teacherIds = [...new Set(matches.map((match) => match.user.id))]

    const results = await Promise.allSettled(
      teacherIds.map(async (id) => {
        const data = await api.getTeacherPricing(id)
        return [id, data.pricing || []]
      }),
    )

    const teacherPricing = Object.fromEntries(
      results.filter((result) => result.status === 'fulfilled').map((result) => result.value),
    )

    return {
      matches,
      teacherPricing,
      totalMatches: data.total ?? matches.length,
    }
  },
)

const discoverSlice = createSlice({
  name: 'discover',
  initialState: {
    matches: [],
    requests: [],
    teacherPricing: {},
    totalMatches: 0,
    loadingMatches: false,
    loadingRequests: false,
    error: '',
    currentRequestId: null,
  },
  reducers: {
    removeRequest(state, action) {
      state.requests = state.requests.filter((request) => request.match_id !== action.payload)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadRequests.pending, (state) => {
        state.loadingRequests = true
      })
      .addCase(loadRequests.fulfilled, (state, action) => {
        state.loadingRequests = false
        state.requests = action.payload
      })
      .addCase(loadRequests.rejected, (state) => {
        state.loadingRequests = false
      })
      .addCase(loadMatches.pending, (state, action) => {
        state.loadingMatches = true
        state.error = ''
        state.currentRequestId = action.meta.requestId
      })
      .addCase(loadMatches.fulfilled, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return
        state.loadingMatches = false
        state.currentRequestId = null
        state.matches = action.payload.matches
        state.teacherPricing = action.payload.teacherPricing
        state.totalMatches = action.payload.totalMatches
      })
      .addCase(loadMatches.rejected, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return
        state.loadingMatches = false
        state.currentRequestId = null
        state.error = action.error.message || 'Could not load matches.'
      })
  },
})

export const { removeRequest } = discoverSlice.actions
export default discoverSlice.reducer
