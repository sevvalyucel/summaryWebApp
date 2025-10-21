using Microsoft.EntityFrameworkCore;
using MeetingSummary.Domain;

namespace MeetingSummary.Infrastructure;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
    }

    public DbSet<Meeting> Meetings { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Meeting>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).HasMaxLength(200);
            entity.Property(e => e.RawNotes).IsRequired();
            entity.Property(e => e.SummaryJson).HasDefaultValue("[]");
            entity.Property(e => e.DecisionsJson).HasDefaultValue("[]");
            entity.Property(e => e.ActionsJson).HasDefaultValue("[]");
            entity.Property(e => e.EmailDraft).HasDefaultValue("");
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("datetime('now')");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("datetime('now')");
        });
    }
}
