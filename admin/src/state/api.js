import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const api = createApi({
    baseQuery: fetchBaseQuery({ baseUrl: import.meta.env.VITE_APP_BASE_URL }),
    reducerPath: "adminApi",
    tagTypes: [
        "User",
        "Reservations",
        "Rooms",
        "Packages",
        "AddOns",
        "Invoices",
        "Gallery",
    ],
    endpoints: (build) => ({
        // User endpoints
        getUser: build.query({
            query: (id) => `general/user/${id}`,
            providesTags: ["User"],
        }),

        // Reservation endpoints
        getReservations: build.query({
            query: ({
                page,
                pageSize,
                sort,
                search,
                status,
                startDate,
                endDate,
            }) => ({
                url: "api/reservations",
                method: "GET",
                params: {
                    page,
                    pageSize,
                    sort,
                    search,
                    status,
                    startDate,
                    endDate,
                },
            }),
            providesTags: ["Reservations"],
        }),
        getReservation: build.query({
            query: (id) => `api/reservations/${id}`,
            providesTags: ["Reservations"],
        }),
        createReservation: build.mutation({
            query: (reservation) => ({
                url: "api/reservations",
                method: "POST",
                body: reservation,
            }),
            invalidatesTags: ["Reservations"],
        }),
        updateReservation: build.mutation({
            query: ({ id, ...reservation }) => ({
                url: `api/reservations/${id}`,
                method: "PATCH",
                body: reservation,
            }),
            invalidatesTags: ["Reservations"],
        }),
        deleteReservation: build.mutation({
            query: (id) => ({
                url: `api/reservations/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Reservations"],
        }),
        cancelReservation: build.mutation({
            query: ({ id, reason }) => ({
                url: `api/reservations/${id}/cancel`,
                method: "PATCH",
                body: { reason },
            }),
            invalidatesTags: ["Reservations"],
        }),

        // Availability endpoints
        checkAvailability: build.mutation({
            query: (availabilityParams) => ({
                url: "api/availability/check",
                method: "POST",
                body: availabilityParams,
            }),
        }),
        getAvailabilityCalendar: build.query({
            query: ({ startDate, endDate }) => ({
                url: "api/availability/calendar",
                method: "GET",
                params: { startDate, endDate },
            }),
            providesTags: ["Availability"],
        }),
        getAvailabilityForPeriod: build.query({
            query: ({ startDate, endDate }) => ({
                url: "api/availability/period",
                method: "GET",
                params: { startDate, endDate },
            }),
            providesTags: ["Availability"],
        }),
        blockDates: build.mutation({
            query: (blockParams) => ({
                url: "api/availability/block",
                method: "POST",
                body: blockParams,
            }),
            invalidatesTags: ["Availability"],
        }),
        unblockDates: build.mutation({
            query: (unblockParams) => ({
                url: "api/availability/unblock",
                method: "POST",
                body: unblockParams,
            }),
            invalidatesTags: ["Availability"],
        }),

        // Package endpoints
        getPackages: build.query({
            query: () => "api/packages",
            providesTags: ["Packages"],
        }),

        // AddOn endpoints
        getAddOns: build.query({
            query: () => "api/addons",
            providesTags: ["AddOns"],
        }),

        // Invoice endpoints
        getInvoices: build.query({
            query: ({ page, pageSize, sort, search }) => ({
                url: "api/invoices",
                method: "GET",
                params: { page, pageSize, sort, search },
            }),
            providesTags: ["Invoices"],
        }),
        getInvoice: build.query({
            query: (id) => `api/invoices/${id}`,
            providesTags: ["Invoices"],
        }),
        createInvoice: build.mutation({
            query: (invoice) => ({
                url: "api/invoices",
                method: "POST",
                body: invoice,
            }),
            invalidatesTags: ["Invoices"],
        }),

        // Gallery endpoints
        getGalleryImages: build.query({
            query: ({ category }) => ({
                url: "api/gallery",
                method: "GET",
                params: { category },
            }),
            providesTags: ["Gallery"],
        }),
        uploadImage: build.mutation({
            query: (formData) => ({
                url: "api/gallery/upload",
                method: "POST",
                body: formData,
            }),
            invalidatesTags: ["Gallery"],
        }),
    }),
});

export const {
    useGetUserQuery,
    useGetReservationsQuery,
    useGetReservationQuery,
    useCreateReservationMutation,
    useUpdateReservationMutation,
    useDeleteReservationMutation,
    useCancelReservationMutation,
    useCheckAvailabilityMutation,
    useGetAvailabilityCalendarQuery,
    useGetAvailabilityForPeriodQuery,
    useBlockDatesMutation,
    useUnblockDatesMutation,
    useGetPackagesQuery,
    useGetAddOnsQuery,
    useGetInvoicesQuery,
    useGetInvoiceQuery,
    useCreateInvoiceMutation,
    useGetGalleryImagesQuery,
    useUploadImageMutation,
} = api;
