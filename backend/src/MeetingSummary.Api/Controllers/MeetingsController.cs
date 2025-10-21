using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MeetingSummary.Infrastructure;
using MeetingSummary.Domain;

namespace MeetingSummary.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MeetingsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public MeetingsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/meetings
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Meeting>>> GetMeetings()
    {
        return await _context.Meetings
            .OrderByDescending(m => m.CreatedAt)
            .ToListAsync();
    }

    // GET: api/meetings/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<Meeting>> GetMeeting(Guid id)
    {
        var meeting = await _context.Meetings.FindAsync(id);

        if (meeting == null)
        {
            return NotFound();
        }

        return meeting;
    }

    // POST: api/meetings/summarize
    [HttpPost("summarize")]
    public async Task<ActionResult<Meeting>> SummarizeMeeting([FromBody] SummarizeRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.RawNotes))
        {
            return BadRequest("Raw notes cannot be empty");
        }

        var meeting = new Meeting
        {
            Id = Guid.NewGuid(),
            Title = request.Title,
            RawNotes = request.RawNotes,
            SummaryJson = "[]",
            DecisionsJson = "[]",
            ActionsJson = "[]",
            EmailDraft = "",
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        // TODO: Grok AI integration will be added here
        // For now, we'll just save the meeting with empty summaries

        _context.Meetings.Add(meeting);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetMeeting), new { id = meeting.Id }, meeting);
    }

    // GET: api/meetings/{id}/download
    [HttpGet("{id}/download")]
    public async Task<IActionResult> DownloadMeeting(Guid id)
    {
        var meeting = await _context.Meetings.FindAsync(id);

        if (meeting == null)
        {
            return NotFound();
        }

        var content = GenerateTextContent(meeting);
        var fileName = $"meeting_{meeting.CreatedAt:yyyyMMdd_HHmmss}.txt";

        return File(System.Text.Encoding.UTF8.GetBytes(content), "text/plain", fileName);
    }

    private string GenerateTextContent(Meeting meeting)
    {
        var content = $"Toplantı Özeti\n";
        content += $"================\n\n";
        content += $"Başlık: {meeting.Title ?? "Başlıksız"}\n";
        content += $"Tarih: {meeting.CreatedAt:dd.MM.yyyy HH:mm}\n\n";
        
        content += $"Ham Notlar:\n";
        content += $"{meeting.RawNotes}\n\n";
        
        // TODO: Add AI-generated content when Grok integration is ready
        content += $"Yönetici Özeti:\n";
        content += $"[AI ile oluşturulacak]\n\n";
        
        content += $"Kararlar:\n";
        content += $"[AI ile oluşturulacak]\n\n";
        
        content += $"Aksiyonlar:\n";
        content += $"[AI ile oluşturulacak]\n\n";
        
        content += $"E-posta Taslağı:\n";
        content += $"[AI ile oluşturulacak]\n";

        return content;
    }
}

public class SummarizeRequest
{
    public string? Title { get; set; }
    public string RawNotes { get; set; } = string.Empty;
}
