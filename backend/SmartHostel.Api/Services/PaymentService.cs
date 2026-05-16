using MySqlConnector;
using SmartHostel.Api.Contracts.Payments;
using SmartHostel.Api.Infrastructure;
using SmartHostel.Api.Models;

namespace SmartHostel.Api.Services;

public interface IPaymentService
{
    Task<IReadOnlyList<Payment>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<Payment> UpsertAsync(UpsertPaymentRequest request, CancellationToken cancellationToken = default);
    Task<PaymentReceipt?> GenerateReceiptAsync(int paymentId, CancellationToken cancellationToken = default);
}

public sealed class PaymentService : IPaymentService
{
    private readonly IMySqlConnectionFactory _connectionFactory;

    public PaymentService(IMySqlConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public async Task<IReadOnlyList<Payment>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        const string sql = """
            SELECT p.payment_id, p.student_id, s.full_name AS student_name, p.billing_month, p.amount_due,
                   p.amount_paid, p.balance_after_payment, p.payment_method, p.payment_status,
                   p.receipt_number, p.paid_on
            FROM payments p
            INNER JOIN students s ON s.student_id = p.student_id
            ORDER BY p.billing_month DESC, s.full_name;
            """;

        await using var command = new MySqlCommand(sql, connection);
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);

        var payments = new List<Payment>();
        while (await reader.ReadAsync(cancellationToken))
        {
            payments.Add(MapPayment(reader));
        }

        return payments;
    }

    public async Task<Payment> UpsertAsync(UpsertPaymentRequest request, CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);

        var billingMonth = new DateTime(request.BillingMonth.Year, request.BillingMonth.Month, 1);
        var paymentStatus = request.AmountPaid >= request.AmountDue
            ? "Paid"
            : request.AmountPaid <= 0
                ? "Pending"
                : "Partial";

        var receiptNumber = string.IsNullOrWhiteSpace(request.ReceiptNumber)
            ? $"RCPT-{request.StudentId}-{DateTime.UtcNow:yyMMddHHmmss}"
            : request.ReceiptNumber;

        const string sql = """
            INSERT INTO payments (
                student_id, billing_month, amount_due, amount_paid, payment_method, payment_status, receipt_number, paid_on
            ) VALUES (
                @studentId, @billingMonth, @amountDue, @amountPaid, @paymentMethod, @paymentStatus, @receiptNumber,
                CASE WHEN @amountPaid > 0 THEN NOW() ELSE NULL END
            )
            ON DUPLICATE KEY UPDATE
                amount_due = VALUES(amount_due),
                amount_paid = VALUES(amount_paid),
                payment_method = VALUES(payment_method),
                payment_status = VALUES(payment_status),
                receipt_number = VALUES(receipt_number),
                paid_on = CASE WHEN VALUES(amount_paid) > 0 THEN NOW() ELSE NULL END;
            """;

        await using var command = new MySqlCommand(sql, connection);
        command.Parameters.AddWithValue("@studentId", request.StudentId);
        command.Parameters.AddWithValue("@billingMonth", billingMonth);
        command.Parameters.AddWithValue("@amountDue", request.AmountDue);
        command.Parameters.AddWithValue("@amountPaid", request.AmountPaid);
        command.Parameters.AddWithValue("@paymentMethod", request.PaymentMethod);
        command.Parameters.AddWithValue("@paymentStatus", paymentStatus);
        command.Parameters.AddWithValue("@receiptNumber", receiptNumber);
        await command.ExecuteNonQueryAsync(cancellationToken);

        const string loadSql = """
            SELECT p.payment_id, p.student_id, s.full_name AS student_name, p.billing_month, p.amount_due,
                   p.amount_paid, p.balance_after_payment, p.payment_method, p.payment_status,
                   p.receipt_number, p.paid_on
            FROM payments p
            INNER JOIN students s ON s.student_id = p.student_id
            WHERE p.student_id = @studentId AND p.billing_month = @billingMonth
            LIMIT 1;
            """;

        await using var loadCommand = new MySqlCommand(loadSql, connection);
        loadCommand.Parameters.AddWithValue("@studentId", request.StudentId);
        loadCommand.Parameters.AddWithValue("@billingMonth", billingMonth);

        await using var reader = await loadCommand.ExecuteReaderAsync(cancellationToken);
        if (!await reader.ReadAsync(cancellationToken))
        {
            throw new InvalidOperationException("Payment record was saved but could not be loaded.");
        }

        return MapPayment(reader);
    }

    public async Task<PaymentReceipt?> GenerateReceiptAsync(int paymentId, CancellationToken cancellationToken = default)
    {
        await using var connection = await _connectionFactory.CreateOpenConnectionAsync(cancellationToken);
        const string sql = """
            SELECT IFNULL(p.receipt_number, CONCAT('RCPT-PENDING-', p.payment_id)) AS receipt_number,
                   s.full_name,
                   s.enrollment_no,
                   DATE_FORMAT(p.billing_month, '%M %Y') AS billing_month_label,
                   p.amount_due,
                   p.amount_paid,
                   p.balance_after_payment,
                   p.payment_method,
                   IFNULL(DATE_FORMAT(p.paid_on, '%d %b %Y %H:%i'), 'Pending') AS paid_on_label
            FROM payments p
            INNER JOIN students s ON s.student_id = p.student_id
            WHERE p.payment_id = @paymentId
            LIMIT 1;
            """;

        await using var command = new MySqlCommand(sql, connection);
        command.Parameters.AddWithValue("@paymentId", paymentId);

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        if (!await reader.ReadAsync(cancellationToken))
        {
            return null;
        }

        return new PaymentReceipt
        {
            ReceiptNumber = reader.GetStringValue("receipt_number"),
            StudentName = reader.GetStringValue("full_name"),
            EnrollmentNo = reader.GetStringValue("enrollment_no"),
            BillingMonth = reader.GetStringValue("billing_month_label"),
            AmountDue = reader.GetDecimalValue("amount_due"),
            AmountPaid = reader.GetDecimalValue("amount_paid"),
            Balance = reader.GetDecimalValue("balance_after_payment"),
            PaymentMethod = reader.GetStringValue("payment_method"),
            PaidOn = reader.GetStringValue("paid_on_label")
        };
    }

    private static Payment MapPayment(MySqlDataReader reader)
    {
        return new Payment
        {
            PaymentId = reader.GetInt32Value("payment_id"),
            StudentId = reader.GetInt32Value("student_id"),
            StudentName = reader.GetStringValue("student_name"),
            BillingMonth = reader.GetDateTimeValue("billing_month"),
            AmountDue = reader.GetDecimalValue("amount_due"),
            AmountPaid = reader.GetDecimalValue("amount_paid"),
            BalanceAfterPayment = reader.GetDecimalValue("balance_after_payment"),
            PaymentMethod = reader.GetStringValue("payment_method"),
            PaymentStatus = reader.GetStringValue("payment_status"),
            ReceiptNumber = reader.GetStringValue("receipt_number"),
            PaidOn = reader.GetNullableDateTimeValue("paid_on")
        };
    }
}
