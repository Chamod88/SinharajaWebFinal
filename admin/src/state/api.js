import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Create a customized fetch base query with auth token
const baseQueryWithAuth = fetchBaseQuery({
    baseUrl: import.meta.env.VITE_APP_BASE_URL,
    prepareHeaders: (headers, { getState }) => {
        // Get the token from auth state
        const token = getState().auth.token;
        
        // If we have a token, set the authorization header
        if (token) {
            headers.set('Authorization', `Bearer ${token}`);
        }
        
        return headers;
    },
    credentials: 'include', // This allows cookies to be sent with requests
});

export const api = createApi({
    baseQuery: baseQueryWithAuth,
    reducerPath: "adminApi",
    tagTypes: [
        "User",
        "Reservations",
        "Rooms",
        "Packages",
        "AddOns",
        "Invoices",
        "Gallery",
        "Availability",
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
            query: ({ active, popular, sort } = {}) => {
                const params = {};
                if (active !== undefined) params.active = active;
                if (popular !== undefined) params.popular = popular;
                if (sort) params.sort = sort;

                return {
                    url: "api/packages",
                    method: "GET",
                    params,
                };
            },
            providesTags: ["Packages"],
        }),
        getPackage: build.query({
            query: (id) => `api/packages/${id}`,
            providesTags: ["Packages"],
        }),
        createPackage: build.mutation({
            query: (packageData) => ({
                url: "api/packages",
                method: "POST",
                body: packageData,
            }),
            invalidatesTags: ["Packages"],
        }),
        updatePackage: build.mutation({
            query: ({ id, ...packageData }) => ({
                url: `api/packages/${id}`,
                method: "PUT",
                body: packageData,
            }),
            invalidatesTags: ["Packages"],
        }),
        deletePackage: build.mutation({
            query: (id) => ({
                url: `api/packages/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Packages"],
        }),
        togglePackageStatus: build.mutation({
            query: (id) => ({
                url: `api/packages/${id}/toggle-status`,
                method: "PATCH",
            }),
            invalidatesTags: ["Packages"],
        }),

        // AddOn endpoints
        getAddOns: build.query({
            query: ({ active } = {}) => {
                const params = {};
                if (active !== undefined) params.active = active;

                return {
                    url: "api/addons",
                    method: "GET",
                    params,
                };
            },
            providesTags: ["AddOns"],
        }),
        getAddOn: build.query({
            query: (id) => `api/addons/${id}`,
            providesTags: ["AddOns"],
        }),
        createAddOn: build.mutation({
            query: (addOnData) => ({
                url: "api/addons",
                method: "POST",
                body: addOnData,
            }),
            invalidatesTags: ["AddOns"],
        }),
        updateAddOn: build.mutation({
            query: ({ id, ...addOnData }) => ({
                url: `api/addons/${id}`,
                method: "PATCH",
                body: addOnData,
            }),
            invalidatesTags: ["AddOns"],
        }),
        deleteAddOn: build.mutation({
            query: (id) => ({
                url: `api/addons/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["AddOns"],
        }),
        toggleAddOnStatus: build.mutation({
            query: (id) => ({
                url: `api/addons/${id}/toggle-status`,
                method: "PATCH",
            }),
            invalidatesTags: ["AddOns"],
        }),
        
        // Invoice endpoints
        getInvoices: build.query({
            query: ({
                page,
                pageSize,
                sort,
                search,
                status,
                startDate,
                endDate,
            }) => ({
                url: "api/invoices",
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
        createInvoiceFromReservation: build.mutation({
            query: (reservationId) => ({
                url: `api/invoices/from-reservation/${reservationId}`,
                method: "POST",
            }),
            invalidatesTags: ["Invoices"],
        }),
        updateInvoice: build.mutation({
            query: ({ id, ...invoice }) => ({
                url: `api/invoices/${id}`,
                method: "PATCH",
                body: invoice,
            }),
            invalidatesTags: ["Invoices"],
        }),
        deleteInvoice: build.mutation({
            query: (id) => ({
                url: `api/invoices/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Invoices"],
        }),
        markInvoiceAsPaid: build.mutation({
            query: ({ id, paymentMethod, paymentDate }) => ({
                url: `api/invoices/${id}/mark-paid`,
                method: "PATCH",
                body: { paymentMethod, paymentDate },
            }),
            invalidatesTags: ["Invoices"],
        }),
        sendInvoiceEmail: build.mutation({
            query: (id) => ({
                url: `api/invoices/${id}/send`,
                method: "POST",
            }),
            invalidatesTags: ["Invoices"],
        }),

        // Gallery endpoints
        getGalleryImages: build.query({
            query: ({ category, active, sort } = {}) => {
                const params = {};
                if (category) params.category = category;
                if (active !== undefined) params.active = active;
                if (sort) params.sort = sort;
                
                return {
                    url: "api/gallery",
                    method: "GET",
                    params
                };
            },
            providesTags: ["Gallery"],
        }),
        getGalleryImage: build.query({
            query: (id) => `api/gallery/${id}`,
            providesTags: ["Gallery"],
        }),
        createGalleryImage: build.mutation({
            query: (galleryData) => ({
                url: "api/gallery",
                method: "POST",
                body: galleryData,
            }),
            invalidatesTags: ["Gallery"],
        }),
        updateGalleryImage: build.mutation({
            query: ({ id, ...galleryData }) => ({
                url: `api/gallery/${id}`,
                method: "PATCH",
                body: galleryData,
            }),
            invalidatesTags: ["Gallery"],
        }),
        deleteGalleryImage: build.mutation({
            query: (id) => ({
                url: `api/gallery/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Gallery"],
        }),
        toggleGalleryImageStatus: build.mutation({
            query: (id) => ({
                url: `api/gallery/${id}/toggle-status`,
                method: "PATCH",
            }),
            invalidatesTags: ["Gallery"],
        }),
        updateGalleryPositions: build.mutation({
            query: (positions) => ({
                url: "api/gallery/update-positions",
                method: "PATCH",
                body: { positions },
            }),
            invalidatesTags: ["Gallery"],
        }),
        uploadGalleryImage: build.mutation({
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
    useGetPackageQuery,
    useCreatePackageMutation,
    useUpdatePackageMutation,
    useDeletePackageMutation,
    useTogglePackageStatusMutation,
    useGetAddOnsQuery,
    useCreateAddOnMutation,
    useUpdateAddOnMutation,
    useDeleteAddOnMutation,
    useToggleAddOnStatusMutation,
    useGetInvoicesQuery,
    useGetInvoiceQuery,
    useCreateInvoiceMutation,
    useCreateInvoiceFromReservationMutation,
    useUpdateInvoiceMutation,
    useDeleteInvoiceMutation,
    useMarkInvoiceAsPaidMutation,
    useSendInvoiceEmailMutation,
    useGetGalleryImagesQuery,
    useGetGalleryImageQuery,
    useCreateGalleryImageMutation,
    useUpdateGalleryImageMutation,
    useDeleteGalleryImageMutation,
    useToggleGalleryImageStatusMutation,
    useUpdateGalleryPositionsMutation,
    useUploadGalleryImageMutation,
} = api;