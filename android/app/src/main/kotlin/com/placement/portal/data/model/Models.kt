package com.placement.portal.data.model

data class LoginRequest(val email: String, val password: String)

data class UserDto(
    val id: String,
    val name: String,
    val email: String,
    val role: String,
)

data class LoginResponse(
    val access_token: String,
    val user: UserDto,
)

data class ProfileDto(
    val id: String?,
    val branch: String?,
    val graduationYear: Int?,
    val cgpa: String?,
    val phone: String?,
    val skillTags: List<String>?,
    val tagConfidence: String?,   // "High" | "Med" | "Low"
    val completionPct: Int,
)
