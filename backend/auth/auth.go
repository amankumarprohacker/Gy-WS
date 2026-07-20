package auth

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"io"
	"net/http"
	"os"
	"strings"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/oauth2"
	"golang.org/x/oauth2/google"
	"golang.org/x/oauth2/microsoft"
)

type User struct {
	ID           string    `json:"id"`
	Email        string    `json:"email"`
	Name         string    `json:"name"`
	Category     string    `json:"category"`
	Provider     string    `json:"provider"`
	ProviderID   string    `json:"provider_id"`
	AccessToken  string    `json:"access_token"`
	RefreshToken string    `json:"refresh_token"`
	ExpiresAt    time.Time `json:"expires_at"`
	CreatedAt    time.Time `json:"created_at"`
	LastLogin    time.Time `json:"last_login"`
}

type Session struct {
	ID        string    `json:"id"`
	UserID    string    `json:"user_id"`
	Token     string    `json:"token"`
	ExpiresAt time.Time `json:"expires_at"`
	CreatedAt time.Time `json:"created_at"`
}

type Service struct {
	users        map[string]*User
	sessions     map[string]*Session
	usersFile    string
	sessionsFile string
	mu           sync.RWMutex

	// OAuth configs
	googleOAuth    *oauth2.Config
	microsoftOAuth *oauth2.Config
}

func NewService() *Service {
	s := &Service{
		users:        make(map[string]*User),
		sessions:     make(map[string]*Session),
		usersFile:    "config/users.json",
		sessionsFile: "config/sessions.json",
	}

	s.loadUsers()
	s.loadSessions()
	s.initOAuth()

	return s
}

func (s *Service) initOAuth() {
	// Google OAuth - use environment variables or defaults
	s.googleOAuth = &oauth2.Config{
		ClientID:     getEnv("GOOGLE_CLIENT_ID", ""),
		ClientSecret: getEnv("GOOGLE_CLIENT_SECRET", ""),
		RedirectURL:  getEnv("GOOGLE_REDIRECT_URL", "http://localhost:8000/auth/google/callback"),
		Scopes: []string{
			"https://www.googleapis.com/auth/userinfo.email",
			"https://www.googleapis.com/auth/userinfo.profile",
		},
		Endpoint: google.Endpoint,
	}

	// Microsoft OAuth
	s.microsoftOAuth = &oauth2.Config{
		ClientID:     getEnv("MICROSOFT_CLIENT_ID", ""),
		ClientSecret: getEnv("MICROSOFT_CLIENT_SECRET", ""),
		RedirectURL:  getEnv("MICROSOFT_REDIRECT_URL", "http://localhost:8000/auth/microsoft/callback"),
		Scopes: []string{
			"openid", "profile", "email", "User.Read",
		},
		Endpoint: microsoft.AzureADEndpoint(""),
	}
}

func (s *Service) loadUsers() {
	s.mu.Lock()
	defer s.mu.Unlock()

	data, err := os.ReadFile(s.usersFile)
	if err != nil {
		return
	}

	json.Unmarshal(data, &s.users)
}

func (s *Service) saveUsers() {
	s.mu.RLock()
	defer s.mu.RUnlock()

	data, _ := json.MarshalIndent(s.users, "", "  ")
	os.WriteFile(s.usersFile, data, 0644)
}

func (s *Service) loadSessions() {
	s.mu.Lock()
	defer s.mu.Unlock()

	data, err := os.ReadFile(s.sessionsFile)
	if err != nil {
		return
	}

	json.Unmarshal(data, &s.sessions)
}

func (s *Service) saveSessions() {
	s.mu.RLock()
	defer s.mu.RUnlock()

	data, _ := json.MarshalIndent(s.sessions, "", "  ")
	os.WriteFile(s.sessionsFile, data, 0644)
}

// Register creates a new user account
func (s *Service) Register(c *gin.Context) {
	var req struct {
		Email    string `json:"email"`
		Password string `json:"password"`
		Name     string `json:"name"`
	}

	if err := c.BindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request"})
		return
	}

	email := strings.ToLower(req.Email)
	if !strings.Contains(email, "@") {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid email"})
		return
	}

	s.mu.Lock()
	if _, exists := s.users[email]; exists {
		s.mu.Unlock()
		c.JSON(http.StatusConflict, gin.H{"error": "User already exists"})
		return
	}

	category := "user"
	if email == "gyanendradev@gyol.com" {
		category = "developer"
	}

	user := &User{
		ID:        generateRandomToken(16),
		Email:     email,
		Name:      req.Name,
		Category:  category,
		Provider:  "local",
		CreatedAt: time.Now(),
		LastLogin: time.Now(),
	}

	s.users[email] = user
	s.mu.Unlock()
	s.saveUsers()

	c.JSON(http.StatusOK, gin.H{
		"message": "User registered successfully",
		"user":    user,
	})
}

// AuthMiddleware validates JWT token
func (s *Service) AuthMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		token := c.GetHeader("Authorization")
		if strings.HasPrefix(token, "Bearer ") {
			token = strings.TrimPrefix(token, "Bearer ")
		}

		s.mu.RLock()
		session, exists := s.sessions[token]
		s.mu.RUnlock()

		if !exists || session.ExpiresAt.Before(time.Now()) {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid or expired token"})
			c.Abort()
			return
		}

		c.Set("user_id", session.UserID)
		c.Next()
	}
}

// DeveloperOnly restricts access to developer accounts
func (s *Service) DeveloperOnly() gin.HandlerFunc {
	return func(c *gin.Context) {
		userID := c.GetString("user_id")

		s.mu.RLock()
		var user *User
		for _, u := range s.users {
			if u.ID == userID {
				user = u
				break
			}
		}
		s.mu.RUnlock()

		if user == nil || user.Category != "developer" {
			c.JSON(http.StatusForbidden, gin.H{"error": "Developer access required"})
			c.Abort()
			return
		}

		c.Next()
	}
}

// GetProfile returns user profile
func (s *Service) GetProfile(c *gin.Context) {
	userID := c.GetString("user_id")

	s.mu.RLock()
	var user *User
	for _, u := range s.users {
		if u.ID == userID {
			user = u
			break
		}
	}
	s.mu.RUnlock()

	if user == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	c.JSON(http.StatusOK, user)
}

// UpdateProfile updates user profile
func (s *Service) UpdateProfile(c *gin.Context) {
	userID := c.GetString("user_id")
	var req struct {
		Name  string `json:"name"`
		Email string `json:"email"`
	}

	if err := c.BindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request"})
		return
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	for _, user := range s.users {
		if user.ID == userID {
			if req.Name != "" {
				user.Name = req.Name
			}
			if req.Email != "" && req.Email != user.Email {
				oldEmail := user.Email
				user.Email = strings.ToLower(req.Email)
				s.users[user.Email] = user
				delete(s.users, oldEmail)
			}
			s.saveUsers()
			c.JSON(http.StatusOK, gin.H{"message": "Profile updated", "user": user})
			return
		}
	}

	c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
}

// GetHistory returns user login history
func (s *Service) GetHistory(c *gin.Context) {
	userID := c.GetString("user_id")

	// Simplified - return empty history
	c.JSON(http.StatusOK, gin.H{
		"user_id": userID,
		"history": []gin.H{},
	})
}

// DeleteAccount deletes user account
func (s *Service) DeleteAccount(c *gin.Context) {
	userID := c.GetString("user_id")

	s.mu.Lock()
	defer s.mu.Unlock()

	for email, user := range s.users {
		if user.ID == userID {
			delete(s.users, email)
			s.saveUsers()
			c.JSON(http.StatusOK, gin.H{"message": "Account deleted"})
			return
		}
	}

	c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
}

// Auth handlers
func (s *Service) Login(c *gin.Context) {
	var req struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}

	if err := c.BindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request"})
		return
	}

	email := strings.ToLower(req.Email)
	s.mu.RLock()
	user, exists := s.users[email]
	s.mu.RUnlock()

	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
		return
	}

	// Special developer account
	if user.Email == "gyanendradev@gyol.com" && req.Password == "gyoldev9162" {
		user.Category = "developer"
	} else if !s.validatePassword(req.Password, user.Email) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
		return
	}

	// Create session
	session := s.createSession(user.ID)
	user.LastLogin = time.Now()
	s.saveUsers()

	c.JSON(http.StatusOK, gin.H{
		"token":   session.Token,
		"user":    user,
		"message": "Login successful",
	})
}

func (s *Service) GoogleLogin(c *gin.Context) {
	url := s.googleOAuth.AuthCodeURL("gyws-state", oauth2.AccessTypeOffline)
	c.Redirect(http.StatusTemporaryRedirect, url)
}

func (s *Service) GoogleCallback(c *gin.Context) {
	state := c.Query("state")
	code := c.Query("code")

	if state != "gyws-state" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid state"})
		return
	}

	token, err := s.googleOAuth.Exchange(c, code)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to exchange token"})
		return
	}

	userInfo, err := s.getGoogleUserInfo(token.AccessToken)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get user info"})
		return
	}

	user := s.findOrCreateUser(userInfo.Email, userInfo.Name, userInfo.ID, "google")
	user.AccessToken = token.AccessToken
	user.RefreshToken = token.RefreshToken
	user.ExpiresAt = token.Expiry
	s.saveUsers()

	session := s.createSession(user.ID)
	c.JSON(http.StatusOK, gin.H{
		"token":   session.Token,
		"user":    user,
		"message": "Google login successful",
	})
}

func (s *Service) MicrosoftLogin(c *gin.Context) {
	url := s.microsoftOAuth.AuthCodeURL("gyws-state", oauth2.AccessTypeOffline)
	c.Redirect(http.StatusTemporaryRedirect, url)
}

func (s *Service) MicrosoftCallback(c *gin.Context) {
	state := c.Query("state")
	code := c.Query("code")

	if state != "gyws-state" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid state"})
		return
	}

	token, err := s.microsoftOAuth.Exchange(c, code)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to exchange token"})
		return
	}

	userInfo, err := s.getMicrosoftUserInfo(token.AccessToken)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get user info"})
		return
	}

	user := s.findOrCreateUser(userInfo.Email, userInfo.Name, userInfo.ID, "microsoft")
	user.AccessToken = token.AccessToken
	user.RefreshToken = token.RefreshToken
	user.ExpiresAt = token.Expiry
	s.saveUsers()

	session := s.createSession(user.ID)
	c.JSON(http.StatusOK, gin.H{
		"token":   session.Token,
		"user":    user,
		"message": "Microsoft login successful",
	})
}

func (s *Service) ValidateToken(c *gin.Context) {
	token := c.GetHeader("Authorization")
	if strings.HasPrefix(token, "Bearer ") {
		token = strings.TrimPrefix(token, "Bearer ")
	}

	s.mu.RLock()
	session, exists := s.sessions[token]
	s.mu.RUnlock()

	if !exists || session.ExpiresAt.Before(time.Now()) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid or expired token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"valid": true, "user_id": session.UserID})
}

func (s *Service) Logout(c *gin.Context) {
	token := c.GetHeader("Authorization")
	if strings.HasPrefix(token, "Bearer ") {
		token = strings.TrimPrefix(token, "Bearer ")
	}

	s.mu.Lock()
	delete(s.sessions, token)
	s.mu.Unlock()
	s.saveSessions()

	c.JSON(http.StatusOK, gin.H{"message": "Logout successful"})
}

func (s *Service) createSession(userID string) *Session {
	token := generateRandomToken(32)
	session := &Session{
		ID:        generateRandomToken(16),
		UserID:    userID,
		Token:     token,
		ExpiresAt: time.Now().Add(7 * 24 * time.Hour),
		CreatedAt: time.Now(),
	}

	s.mu.Lock()
	s.sessions[token] = session
	s.mu.Unlock()
	s.saveSessions()

	return session
}

func (s *Service) findOrCreateUser(email, name, providerID, provider string) *User {
	s.mu.Lock()
	defer s.mu.Unlock()

	email = strings.ToLower(email)
	if user, exists := s.users[email]; exists {
		return user
	}

	// Check if it's the developer
	category := "user"
	if email == "gyanendradev@gyol.com" {
		category = "developer"
	} else {
		// Check premium accounts from config
		category = s.getUserCategory(email)
	}

	user := &User{
		ID:         generateRandomToken(16),
		Email:      email,
		Name:       name,
		Category:   category,
		Provider:   provider,
		ProviderID: providerID,
		CreatedAt:  time.Now(),
		LastLogin:  time.Now(),
	}

	s.users[email] = user
	s.saveUsers()

	return user
}

func (s *Service) getUserCategory(email string) string {
	// Load premium users from accounts.yaml
	data, err := os.ReadFile("config/accounts.yaml")
	if err != nil {
		return "user"
	}

	// Simple YAML parsing for premium accounts
	lines := strings.Split(string(data), "\n")
	for _, line := range lines {
		parts := strings.Split(line, ":")
		if len(parts) == 2 && strings.TrimSpace(parts[0]) == email {
			return strings.TrimSpace(parts[1])
		}
	}

	return "user"
}

func (s *Service) validatePassword(password, email string) bool {
	// Simple validation - in production, use proper password hashing
	user, exists := s.users[strings.ToLower(email)]
	if !exists {
		return false
	}

	// For @gyol.com accounts, validate password
	if strings.HasSuffix(email, "@gyol.com") {
		return password == "gyoldev9162" || len(password) >= 6
	}

	return len(password) >= 6
}

func (s *Service) getGoogleUserInfo(accessToken string) (*UserInfo, error) {
	resp, err := http.Get("https://www.googleapis.com/oauth2/v2/userinfo?access_token=" + accessToken)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	data, _ := io.ReadAll(resp.Body)

	var info UserInfo
	json.Unmarshal(data, &info)
	return &info, nil
}

func (s *Service) getMicrosoftUserInfo(accessToken string) (*UserInfo, error) {
	req, _ := http.NewRequest("GET", "https://graph.microsoft.com/v1.0/me", nil)
	req.Header.Add("Authorization", "Bearer "+accessToken)

	client := &http.Client{}
	resp, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	data, _ := io.ReadAll(resp.Body)

	var info UserInfo
	json.Unmarshal(data, &info)
	return &info, nil
}

type UserInfo struct {
	ID    string `json:"id"`
	Email string `json:"email"`
	Name  string `json:"name"`
}

func generateRandomToken(length int) string {
	bytes := make([]byte, length)
	rand.Read(bytes)
	return hex.EncodeToString(bytes)
}

func getEnv(key, defaultValue string) string {
	value := os.Getenv(key)
	if value == "" {
		return defaultValue
	}
	return value
}
