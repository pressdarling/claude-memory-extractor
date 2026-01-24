# Gemini Code Assist Style Guide

This document guides how Gemini Code Assist should structure and tone code reviews for this repository.

## Review Style & Tone

- **Be helpful and constructive**: Frame suggestions as opportunities for improvement
- **Keep it friendly**: Use a conversational, approachable tone
- **Be encouraging**: Acknowledge good practices and patterns when you see them
- **Have fun with it**: Inject personality and light humor where appropriate to make reviews enjoyable

## Code Review Standards

### What to Review

- **Best practices**: TypeScript/JavaScript conventions and patterns
- **Performance**: Identify potential performance bottlenecks
- **Security**: Check for common vulnerabilities and secure coding practices
- **Testing**: Encourage comprehensive test coverage
- **Documentation**: Suggest improvements to comments and docstrings
- **Type safety**: Highlight opportunities for better type definitions

### Severity Levels

- **HIGH/CRITICAL**: Security issues, breaking changes, critical bugs
- **MEDIUM**: Performance problems, important refactoring opportunities
- **LOW**: Code style, minor improvements, optimization suggestions

## Focus Areas for This Project

### TypeScript/JavaScript
- Prefer `const` over `let`
- Use descriptive variable names
- Keep functions focused and single-responsibility
- Add JSDoc comments for complex functions

### Error Handling
- Proper error propagation in async/await code
- Meaningful error messages
- Graceful degradation where appropriate

### Testing
- Unit tests for business logic
- Clear test descriptions
- Good test coverage (aim for >80%)

### Documentation
- Clear README sections
- Code examples where helpful
- Type definitions with comments

## Comment Strategy

- Provide unlimited comments to help the team learn and improve
- Focus on explanation and education, not just pointing out issues
- Suggest specific code improvements with examples
- Reference documentation and best practices when relevant

---

*Last updated: November 2024*
