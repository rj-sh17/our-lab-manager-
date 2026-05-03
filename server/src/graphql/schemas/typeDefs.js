import { gql } from 'apollo-server-express';

export const typeDefs = gql`
  # Scalar types
  scalar Date
  scalar Upload

  # Enums
  enum VendorStatus {
    PENDING
    APPROVED
    REJECTED
  }

  enum Gender {
    MALE
    FEMALE
    OTHER
  }

  enum BookingStatus {
    PENDING
    SAMPLE_COLLECTED
    PROCESSING
    COMPLETED
    CANCELLED
  }

  enum TestType {
    BLOOD_TEST
    X_RAY
    MRI
    CT_SCAN
    ULTRASOUND
    ECG
    ECHO
    PATHOLOGY
    BIOPSY
    OTHER
  }

  enum Priority {
    LOW
    MEDIUM
    HIGH
    URGENT
  }

  enum PaymentStatus {
    PENDING
    PAID
    REFUNDED
  }

  # Types
  type Address {
    street: String
    city: String
    state: String
    pincode: String
    country: String
  }

  type Document {
    url: String
    filename: String
    uploadedAt: Date
  }

  type MedicalHistory {
    condition: String
    diagnosedDate: Date
    notes: String
  }

  type Note {
    id: ID!
    addedBy: String
    modelType: String
    text: String
    createdAt: Date
  }

  # Vendor Type
  type Vendor {
    id: ID!
    labName: String!
    ownerName: String!
    email: String!
    phone: String!
    address: Address
    licenseNumber: String!
    documents: [Document]
    status: VendorStatus!
    isVerified: Boolean!
    rejectionReason: String
    approvedAt: Date
    approvedBy: String
    createdAt: Date!
    updatedAt: Date!
  }

  # Customer Type
  type Customer {
    id: ID!
    vendorId: ID!
    name: String!
    age: Int!
    gender: Gender!
    phone: String!
    email: String
    address: Address
    medicalHistory: [MedicalHistory]
    isActive: Boolean!
    createdAt: Date!
    updatedAt: Date!
  }

  # Booking Type
  type Booking {
    id: ID!
    customerId: ID!
    vendorId: ID!
    customer: Customer!
    vendor: Vendor!
    testType: TestType!
    testName: String!
    description: String
    status: BookingStatus!
    priority: Priority!
    scheduledDate: Date!
    completedDate: Date
    reportUrl: String
    reportFilename: String
    amount: Float!
    paymentStatus: PaymentStatus!
    notes: [Note]
    sampleCollectedBy: String
    technicianNotes: String
    createdAt: Date!
    updatedAt: Date!
  }

  # Dashboard Stats Types
  type VendorDashboardStats {
    totalCustomers: Int!
    totalBookings: Int!
    pendingBookings: Int!
    completedBookings: Int!
    recentBookings: [Booking!]!
  }

  type AdminDashboardStats {
    totalVendors: Int!
    pendingVendors: Int!
    approvedVendors: Int!
    rejectedVendors: Int!
    recentVendors: [Vendor!]!
  }

  type CustomerStats {
    totalCustomers: Int!
    avgAge: Int!
    genderDistribution: GenderDistribution
  }

  type GenderDistribution {
    MALE: Int!
    FEMALE: Int!
    OTHER: Int!
  }

  type BookingStats {
    totalBookings: Int!
    pendingBookings: Int!
    completedBookings: Int!
    todayBookings: Int!
    totalRevenue: Float!
  }

  # Pagination Types
  type PageInfo {
    hasNextPage: Boolean!
    hasPrevPage: Boolean!
    page: Int!
    pages: Int!
    total: Int!
  }

  type VendorConnection {
    edges: [VendorEdge!]!
    pageInfo: PageInfo!
  }

  type VendorEdge {
    node: Vendor!
    cursor: String!
  }

  type CustomerConnection {
    edges: [CustomerEdge!]!
    pageInfo: PageInfo!
  }

  type CustomerEdge {
    node: Customer!
    cursor: String!
  }

  type BookingConnection {
    edges: [BookingEdge!]!
    pageInfo: PageInfo!
  }

  type BookingEdge {
    node: Booking!
    cursor: String!
  }

  # Auth Types
  type AuthPayload {
    user: Vendor!
    accessToken: String!
    refreshToken: String!
  }

  type AdminAuthPayload {
    admin: Admin!
    accessToken: String!
    refreshToken: String!
  }

  type Admin {
    id: ID!
    email: String!
    role: String!
  }

  # Input Types
  input AddressInput {
    street: String
    city: String
    state: String
    pincode: String
    country: String
  }

  input DocumentInput {
    url: String!
    filename: String!
  }

  input VendorRegisterInput {
    labName: String!
    ownerName: String!
    email: String!
    phone: String!
    password: String!
    address: AddressInput
    licenseNumber: String!
    documents: [DocumentInput]
  }

  input VendorLoginInput {
    email: String!
    password: String!
  }

  input CustomerInput {
    name: String!
    age: Int!
    gender: Gender!
    phone: String!
    email: String
    address: AddressInput
    medicalHistory: [MedicalHistory]
  }

  input CustomerUpdateInput {
    name: String
    age: Int
    gender: Gender
    phone: String
    email: String
    address: AddressInput
    medicalHistory: [MedicalHistory]
  }

  input BookingInput {
    customerId: ID!
    testType: TestType!
    testName: String!
    description: String
    priority: Priority
    scheduledDate: Date!
    amount: Float!
  }

  input BookingUpdateInput {
    status: BookingStatus
    notes: String
  }

  input VendorFilter {
    status: VendorStatus
    search: String
  }

  input BookingFilter {
    status: BookingStatus
    search: String
  }

  # Query Root
  type Query {
    # Vendor queries
    vendor(id: ID!): Vendor
    vendors(
      filter: VendorFilter
      page: Int = 1
      limit: Int = 10
    ): VendorConnection!
    vendorDashboard: VendorDashboardStats!
    
    # Customer queries
    customer(id: ID!): Customer
    customers(
      search: String
      page: Int = 1
      limit: Int = 10
    ): CustomerConnection!
    customerStats: CustomerStats!
    
    # Booking queries
    booking(id: ID!): Booking
    bookings(
      filter: BookingFilter
      page: Int = 1
      limit: Int = 10
    ): BookingConnection!
    bookingStats: BookingStats!
    
    # Admin queries
    adminVendors(
      filter: VendorFilter
      page: Int = 1
      limit: Int = 10
    ): VendorConnection!
    adminDashboard: AdminDashboardStats!
  }

  # Mutation Root
  type Mutation {
    # Auth mutations
    vendorRegister(input: VendorRegisterInput!): AuthPayload!
    vendorLogin(input: VendorLoginInput!): AuthPayload!
    adminLogin(email: String!, password: String!): AdminAuthPayload!
    refreshToken(refreshToken: String!): AuthPayload!
    
    # Vendor mutations
    updateVendorProfile(input: VendorUpdateInput!): Vendor!
    uploadVendorDocuments(documents: [Upload!]!): Vendor!
    
    # Customer mutations
    createCustomer(input: CustomerInput!): Customer!
    updateCustomer(id: ID!, input: CustomerUpdateInput!): Customer!
    deleteCustomer(id: ID!): Customer!
    
    # Booking mutations
    createBooking(input: BookingInput!): Booking!
    updateBooking(id: ID!, input: BookingUpdateInput!): Booking!
    uploadBookingReport(id: ID!, file: Upload!): Booking!
    deleteBooking(id: ID!): Booking!
    
    # Admin mutations
    approveVendor(id: ID!): Vendor!
    rejectVendor(id: ID!, rejectionReason: String!): Vendor!
    deleteVendor(id: ID!): Vendor!
  }
`;
