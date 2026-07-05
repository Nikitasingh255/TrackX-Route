using System.ComponentModel.DataAnnotations;
using TrackX.Api.Models;

namespace TrackX.Api.DTOs;

public record SignupRequest(
    [Required] string Name,
    [Required, EmailAddress] string Email,
    [Required, MinLength(8)] string Password,
    [Required] string ConfirmPassword,
    [Required] UserRole Role);

public record LoginRequest([Required, EmailAddress] string Email, [Required] string Password);

public record AuthResponse(string Token, int UserId, string Name, string Email, string Role);
