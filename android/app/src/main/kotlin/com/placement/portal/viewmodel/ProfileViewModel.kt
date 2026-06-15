package com.placement.portal.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.placement.portal.data.api.ApiClient
import com.placement.portal.data.model.LoginRequest
import com.placement.portal.data.model.ProfileDto
import com.placement.portal.data.model.UserDto
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

sealed class UiState<out T> {
    object Idle    : UiState<Nothing>()
    object Loading : UiState<Nothing>()
    data class Success<T>(val data: T) : UiState<T>()
    data class Error(val message: String) : UiState<Nothing>()
}

class ProfileViewModel : ViewModel() {

    private val api = ApiClient.service

    // ── Auth state ────────────────────────────────────────────────────────
    private val _authState = MutableStateFlow<UiState<UserDto>>(UiState.Idle)
    val authState: StateFlow<UiState<UserDto>> = _authState.asStateFlow()

    // ── Profile state ─────────────────────────────────────────────────────
    private val _profileState = MutableStateFlow<UiState<ProfileDto>>(UiState.Idle)
    val profileState: StateFlow<UiState<ProfileDto>> = _profileState.asStateFlow()

    private var token: String = ""

    // ── Login ─────────────────────────────────────────────────────────────
    fun login(email: String, password: String) {
        viewModelScope.launch {
            _authState.value = UiState.Loading
            try {
                val res = api.login(LoginRequest(email, password))
                token = res.access_token
                _authState.value = UiState.Success(res.user)
                // Auto-load profile after login
                loadProfile()
            } catch (e: Exception) {
                _authState.value = UiState.Error(
                    e.localizedMessage ?: "Login failed. Check your credentials."
                )
            }
        }
    }

    // ── Fetch profile ─────────────────────────────────────────────────────
    fun loadProfile() {
        if (token.isBlank()) return
        viewModelScope.launch {
            _profileState.value = UiState.Loading
            try {
                val profile = api.getProfile("Bearer $token")
                _profileState.value = UiState.Success(profile)
            } catch (e: Exception) {
                _profileState.value = UiState.Error(
                    e.localizedMessage ?: "Failed to load profile."
                )
            }
        }
    }

    fun logout() {
        token = ""
        _authState.value  = UiState.Idle
        _profileState.value = UiState.Idle
    }
}
