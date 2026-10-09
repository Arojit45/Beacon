# Stage 1: Build the optimized server image
FROM quay.io/keycloak/keycloak:26.8.0 AS builder

# Inform the builder which database provider you are using
ENV KC_DB=mysql

# Copy your custom themes folder
COPY --chown=keycloak:keycloak my-keycloak-themes/ /opt/keycloak/themes/

# Run the build command to cook the custom theme and database configs into the core image
RUN /opt/keycloak/bin/kc.sh build

# Stage 2: Final execution image (FIXED VERSION MATCH HERE)
FROM quay.io/keycloak/keycloak:26.8.0
COPY --from=builder /opt/keycloak/ /opt/keycloak/

USER keycloak

# CRUCIAL: Pass the --optimized flag to tell Keycloak to skip configuration steps on startup
ENTRYPOINT ["/opt/keycloak/bin/kc.sh"]
CMD ["start", "--optimized"]

