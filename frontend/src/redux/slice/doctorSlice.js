import { createSlice } from "@reduxjs/toolkit"

const initialState = {
    appointments: [],
    patients: [],
    prescriptions: [],
    labReports: [],
    loading: false,
    error: null,
}

const doctorSlice = createSlice({
    name: "doctor",
    initialState,
    reducers: {
        // Appointments
        setAppointments: (state, action) => {
            state.appointments = action.payload
        },
        addAppointment: (state, action) => {
            state.appointments.push(action.payload)
        },
        updateAppointment: (state, action) => {
            const index = state.appointments.findIndex((a) => a._id === action.payload._id)
            if (index !== -1) {
                state.appointments[index] = action.payload
            }
        },
        removeAppointment: (state, action) => {
            state.appointments = state.appointments.filter((a) => a._id !== action.payload)
        },

        // Patients
        setPatients: (state, action) => {
            state.patients = action.payload
        },
        addPatient: (state, action) => {
            state.patients.push(action.payload)
        },

        // Prescriptions
        setPrescriptions: (state, action) => {
            state.prescriptions = action.payload
        },
        addPrescription: (state, action) => {
            state.prescriptions.push(action.payload)
        },
        updatePrescription: (state, action) => {
            const index = state.prescriptions.findIndex((p) => p._id === action.payload._id)
            if (index !== -1) {
                state.prescriptions[index] = action.payload
            }
        },

        // Lab Reports
        setLabReports: (state, action) => {
            state.labReports = action.payload
        },
        addLabReport: (state, action) => {
            state.labReports.push(action.payload)
        },

        // Loading and Error
        setLoading: (state, action) => {
            state.loading = action.payload
        },
        setError: (state, action) => {
            state.error = action.payload
        },
        clearError: (state) => {
            state.error = null
        },
    },
})

export const {
    setAppointments,
    addAppointment,
    updateAppointment,
    removeAppointment,
    setPatients,
    addPatient,
    setPrescriptions,
    addPrescription,
    updatePrescription,
    setLabReports,
    addLabReport,
    setLoading,
    setError,
    clearError,
} = doctorSlice.actions

export default doctorSlice.reducer
