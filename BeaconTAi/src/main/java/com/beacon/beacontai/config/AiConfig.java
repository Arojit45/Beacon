package com.beacon.beacontai.config;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.client.advisor.SimpleLoggerAdvisor;
import org.springframework.ai.chat.client.advisor.api.Advisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.memory.MessageWindowChatMemory;
import org.springframework.ai.openai.OpenAiChatModel;
import org.springframework.ai.chat.memory.repository.jdbc.JdbcChatMemoryRepository;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;


@Configuration
public class AiConfig {

    @Bean
    ChatMemory chatMemory(JdbcChatMemoryRepository jdbcChatMemoryRepository){
        return MessageWindowChatMemory.builder().maxMessages(6)
                .chatMemoryRepository(jdbcChatMemoryRepository)
                .build();
    }
    @Bean("aiClient")
    public ChatClient openAichatClient(OpenAiChatModel openAiChatModel,ChatMemory chatMemory){
        Advisor advisor = MessageChatMemoryAdvisor.builder(chatMemory)
                .build();
        ChatClient.Builder chatBuilder = ChatClient.builder(openAiChatModel)
                .defaultAdvisors(List.of(new SimpleLoggerAdvisor(),advisor));
        return chatBuilder.build();
    }

}
