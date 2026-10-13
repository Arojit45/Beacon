
package com.beacon.codeservice.submission.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

import java.security.Principal;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig
        implements WebSocketMessageBrokerConfigurer {

    private static final String WS_ENDPOINT =
            "/beacon/api/v1/code/ws";

    @Override
    public void registerStompEndpoints(
            StompEndpointRegistry registry) {

        registry.addEndpoint(WS_ENDPOINT)
                .setAllowedOrigins(
                        "*"
                );
    }

    @Override
    public void configureMessageBroker(
            MessageBrokerRegistry registry) {

        registry.setApplicationDestinationPrefixes("/app");
        registry.enableSimpleBroker("/queue");
        registry.setUserDestinationPrefix("/user");
    }

    @Override
    public void configureClientInboundChannel(
            ChannelRegistration registration) {

        registration.interceptors(new ChannelInterceptor() {

            @Override
            public Message<?> preSend(
                    Message<?> message,
                    MessageChannel channel) {

                StompHeaderAccessor accessor =
                        MessageHeaderAccessor.getAccessor(
                                message,
                                StompHeaderAccessor.class
                        );

                if (accessor == null) {
                    return message;
                }

                StompCommand command = accessor.getCommand();

                // Require an authenticated handshake Principal.
                if (command == StompCommand.CONNECT
                        || command == StompCommand.SUBSCRIBE
                        || command == StompCommand.SEND) {

                    Principal user = accessor.getUser();

                    if (user == null
                            || user.getName() == null
                            || user.getName().isBlank()) {
                        throw new AccessDeniedException(
                                "Authenticated WebSocket user required"
                        );
                    }
                }

                // Clients may subscribe only to their own
                // user-specific submission notification queue.
                if (command == StompCommand.SUBSCRIBE) {

                    String destination = accessor.getDestination();

                    if (!"/user/queue/submissions".equals(destination)) {
                        throw new AccessDeniedException(
                                "Subscription destination not allowed"
                        );
                    }
                }

                // This notification-only socket accepts no client
                // SEND frames. Add explicit /app/** rules if needed.
                if (command == StompCommand.SEND) {
                    throw new AccessDeniedException(
                            "Client SEND messages are not allowed"
                    );
                }

                return message;
            }
        });
    }
}
