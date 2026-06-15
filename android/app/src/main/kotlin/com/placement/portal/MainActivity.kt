package com.placement.portal

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.lifecycle.viewmodel.compose.viewModel
import com.placement.portal.ui.screens.LoginScreen
import com.placement.portal.ui.screens.ProfileScreen
import com.placement.portal.viewmodel.ProfileViewModel
import com.placement.portal.viewmodel.UiState

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme {
                val vm: ProfileViewModel = viewModel()
                val authState by vm.authState.collectAsState()

                when (val state = authState) {
                    is UiState.Success -> ProfileScreen(user = state.data, viewModel = vm)
                    else               -> LoginScreen(viewModel = vm)
                }
            }
        }
    }
}
