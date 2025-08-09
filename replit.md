# Overview

This is a Flask-based web application that provides a chat interface powered by Google's Gemini AI. The application allows users to interact with the Gemini AI model through a modern, responsive web interface with real-time messaging capabilities. The system features a clean chat UI with markdown support, message formatting, and typing indicators to create an engaging conversational experience.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: Vanilla JavaScript with modern ES6+ features
- **UI Design**: Responsive design using CSS Grid and Flexbox with a modern gradient background
- **Component Structure**: Single-page application with a modular ChatApp class managing all interactions
- **Styling**: CSS custom properties (variables) for consistent theming and easy maintenance
- **Libraries**: 
  - Marked.js for markdown parsing and rendering
  - DOMPurify for XSS protection
  - Font Awesome for iconography

## Backend Architecture
- **Framework**: Flask (Python) with a simple REST API structure
- **API Design**: RESTful endpoints with JSON request/response format
- **Route Structure**: 
  - `/` - Serves the main chat interface
  - `/ask` - Handles POST requests for AI chat interactions
- **Error Handling**: Comprehensive error handling with appropriate HTTP status codes
- **Logging**: Built-in Python logging for debugging and monitoring

## Authentication & Security
- **Session Management**: Flask sessions with configurable secret key
- **Input Validation**: Server-side validation for chat prompts
- **XSS Protection**: Client-side sanitization using DOMPurify
- **Environment Variables**: Secure handling of API keys and configuration

## AI Integration
- **Model**: Google Gemini AI via the official Python client
- **Configuration**: Environment-based API key management
- **Error Handling**: Graceful fallbacks when AI service is unavailable
- **Proxy Support**: Built-in HTTP proxy configuration for development environments

# External Dependencies

## Core Libraries
- **Flask**: Web framework for Python backend
- **Google Gemini AI**: Official Python client for Gemini API integration

## Frontend Libraries (CDN)
- **Marked.js**: Markdown parsing and rendering for chat messages
- **DOMPurify**: XSS protection for user-generated content
- **Font Awesome**: Icon library for UI elements

## Environment Configuration
- **GEMINI_API_KEY**: Required for Gemini AI service integration
- **SESSION_SECRET**: Flask session security (defaults to development key)
- **HTTP_PROXY**: Optional proxy configuration for development environments

## Development Tools
- **Python Logging**: Built-in debugging and monitoring capabilities
- **CSS Custom Properties**: For consistent theming and maintenance