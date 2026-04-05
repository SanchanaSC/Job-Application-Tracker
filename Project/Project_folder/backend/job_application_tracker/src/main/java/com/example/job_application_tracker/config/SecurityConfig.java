package com.example.job_application_tracker.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.example.job_application_tracker.security.CustomUserDetailsService;
import com.example.job_application_tracker.security.JwtFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final CustomUserDetailsService userDetailsService;
    private final JwtFilter jwtFilter;

    public SecurityConfig(JwtFilter jwtFilter, CustomUserDetailsService userDetailsService) {
        this.jwtFilter = jwtFilter;
        this.userDetailsService = userDetailsService;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        //http
        //        .csrf(csrf -> csrf.disable())
//                 .authorizeHttpRequests(auth -> auth
//         .requestMatchers("/api/auth/**").permitAll()

//         // ADMIN only
//         // .requestMatchers("/api/users/**").hasAuthority("ADMIN")
//           .requestMatchers("/api/users/**").permitAll()
//         // USER only
//         .requestMatchers("/api/jobs/**").hasAuthority("USER")

//         .anyRequest().authenticated()
// )

//                 .sessionManagement(session ->
//                         session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
//                 )
//                 // 🔐 Add JWT Filter here
//                 .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);


// http
//     .csrf(csrf -> csrf.disable())
http
    .cors(cors -> cors.configurationSource(corsConfigurationSource()))
    .csrf(csrf -> csrf.disable())
    .authorizeHttpRequests(auth -> auth

    // ✅ FIX: allow preflight requests
    .requestMatchers(org.springframework.http.HttpMethod.OPTIONS, "/**").permitAll()

    // Public endpoints
    .requestMatchers("/api/auth/**").permitAll()

    // Any authenticated user: own profile
    .requestMatchers("/api/users/me").hasAnyRole("USER", "ADMIN")

    // ADMIN only
    .requestMatchers("/api/users/**").hasRole("ADMIN")
    .requestMatchers("/api/dashboard/admin-stats").hasRole("ADMIN")
    .requestMatchers("/api/jobs/admin/all").hasRole("ADMIN")

    // USER or ADMIN
    .requestMatchers("/api/dashboard/**").hasAnyRole("USER", "ADMIN")

    // USER or ADMIN
    .requestMatchers("/api/jobs/**").hasAnyRole("USER", "ADMIN")

    .anyRequest().authenticated()
)
    .sessionManagement(session ->
        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
    )
    .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider(PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder);
        return provider;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder();
    }

    @Bean
public CorsConfigurationSource corsConfigurationSource() {

    CorsConfiguration config = new CorsConfiguration();

    config.setAllowedOrigins(java.util.List.of("http://localhost:5173"));
    config.setAllowedMethods(java.util.List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
    config.setAllowedHeaders(java.util.List.of("*"));
    config.setAllowCredentials(true);

    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", config);

    return source;
}
}