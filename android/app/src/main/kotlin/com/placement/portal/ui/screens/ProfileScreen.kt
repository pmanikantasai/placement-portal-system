package com.placement.portal.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.placement.portal.data.model.ProfileDto
import com.placement.portal.data.model.UserDto
import com.placement.portal.viewmodel.ProfileViewModel
import com.placement.portal.viewmodel.UiState

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProfileScreen(user: UserDto, viewModel: ProfileViewModel) {
    val profileState by viewModel.profileState.collectAsState()
    val indigo = Color(0xFF4F46E5)

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("🎓 Placement Portal", fontWeight = FontWeight.Bold) },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = indigo,
                    titleContentColor = Color.White,
                ),
                actions = {
                    IconButton(onClick = { viewModel.loadProfile() }) {
                        Icon(Icons.Default.Refresh, contentDescription = "Refresh", tint = Color.White)
                    }
                    TextButton(onClick = { viewModel.logout() }) {
                        Text("Logout", color = Color.White)
                    }
                },
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {

            // ── Welcome card ──────────────────────────────────────────────
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = indigo.copy(alpha = 0.08f)),
                shape = RoundedCornerShape(16.dp),
            ) {
                Row(
                    modifier = Modifier.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Column {
                        Text("Welcome back 👋", style = MaterialTheme.typography.bodyMedium, color = Color.Gray)
                        Text(user.name, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                        Text(user.email, style = MaterialTheme.typography.bodySmall, color = Color.Gray)
                    }
                }
            }

            // ── Profile state ─────────────────────────────────────────────
            when (val state = profileState) {
                is UiState.Loading -> {
                    Box(Modifier.fillMaxWidth().padding(32.dp), contentAlignment = Alignment.Center) {
                        CircularProgressIndicator(color = indigo)
                    }
                }

                is UiState.Error -> {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text(
                            text = state.message,
                            modifier = Modifier.padding(16.dp),
                            color = MaterialTheme.colorScheme.onErrorContainer,
                        )
                    }
                }

                is UiState.Success -> {
                    val profile = state.data
                    ProfileContent(profile = profile, indigo = indigo)
                }

                else -> Unit
            }
        }
    }
}

@Composable
private fun ProfileContent(profile: ProfileDto, indigo: Color) {
    val pct = profile.completionPct

    // ── Completion bar ────────────────────────────────────────────────────
    Card(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(16.dp)) {
        Column(Modifier.padding(16.dp)) {
            Row(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("Profile Completion", fontWeight = FontWeight.SemiBold)
                Text(
                    "$pct%",
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 22.sp,
                    color = when {
                        pct >= 80 -> Color(0xFF16A34A)
                        pct >= 50 -> Color(0xFFCA8A04)
                        else      -> Color(0xFFDC2626)
                    },
                )
            }
            Spacer(Modifier.height(8.dp))
            LinearProgressIndicator(
                progress = { pct / 100f },
                modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(50)),
                color = when {
                    pct >= 80 -> Color(0xFF16A34A)
                    pct >= 50 -> Color(0xFFCA8A04)
                    else      -> Color(0xFFDC2626)
                },
                trackColor = Color(0xFFE2E8F0),
            )
        }
    }

    // ── Details card ──────────────────────────────────────────────────────
    Card(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(16.dp)) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("📋 Details", fontWeight = FontWeight.SemiBold, fontSize = 16.sp)
            InfoRow("Branch",          profile.branch ?: "—")
            InfoRow("Graduation Year", profile.graduationYear?.toString() ?: "—")
            InfoRow("CGPA",            profile.cgpa ?: "—")
        }
    }

    // ── Skill Tags ────────────────────────────────────────────────────────
    Card(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(16.dp)) {
        Column(Modifier.padding(16.dp)) {
            Row(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("🏷️ Skill Tags", fontWeight = FontWeight.SemiBold, fontSize = 16.sp)
                profile.tagConfidence?.let { conf ->
                    ConfidenceBadge(conf)
                }
            }
            Spacer(Modifier.height(12.dp))

            val tags = profile.skillTags ?: emptyList()
            if (tags.isEmpty()) {
                Text("No tags yet — upload your resume to extract skills.",
                    style = MaterialTheme.typography.bodySmall, color = Color.Gray)
            } else {
                // Wrap tags manually in rows
                val chunked = tags.chunked(3)
                chunked.forEach { row ->
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        row.forEach { tag -> SkillTagChip(tag, indigo) }
                    }
                    Spacer(Modifier.height(8.dp))
                }
            }
        }
    }
}

@Composable
private fun InfoRow(label: String, value: String) {
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        Text(label, color = Color.Gray, style = MaterialTheme.typography.bodySmall)
        Text(value, fontWeight = FontWeight.Medium, style = MaterialTheme.typography.bodySmall)
    }
}

@Composable
private fun SkillTagChip(tag: String, indigo: Color) {
    Box(
        modifier = Modifier
            .background(indigo.copy(alpha = 0.1f), RoundedCornerShape(50))
            .padding(horizontal = 12.dp, vertical = 6.dp),
    ) {
        Text(tag, color = indigo, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Medium)
    }
}

@Composable
private fun ConfidenceBadge(confidence: String) {
    val (bg, fg) = when (confidence) {
        "High" -> Color(0xFFDCFCE7) to Color(0xFF15803D)
        "Med"  -> Color(0xFFFEF9C3) to Color(0xFFCA8A04)
        else   -> Color(0xFFFEE2E2) to Color(0xFFDC2626)
    }
    Box(
        modifier = Modifier
            .background(bg, RoundedCornerShape(50))
            .padding(horizontal = 10.dp, vertical = 4.dp),
    ) {
        Text("$confidence Confidence", color = fg, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold)
    }
}
