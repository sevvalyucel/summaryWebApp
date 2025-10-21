using System.ComponentModel.DataAnnotations;

namespace MeetingSummary.Domain;

public class Meeting
{
    public Guid Id { get; set; }
    
    public string? Title { get; set; }
    
    [Required]
    public string RawNotes { get; set; } = string.Empty;
    
    public string SummaryJson { get; set; } = "[]";
    
    public string DecisionsJson { get; set; } = "[]";
    
    public string ActionsJson { get; set; } = "[]";
    
    public string EmailDraft { get; set; } = string.Empty;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class ActionItem
{
    public string Assignee { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public string? DueDate { get; set; }
}
