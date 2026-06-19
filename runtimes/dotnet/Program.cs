using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;

var raw = await Console.In.ReadToEndAsync();
var payload = JsonSerializer.Deserialize<HTTPRequest>(raw)!;

using var client = new HttpClient { Timeout = TimeSpan.FromSeconds(30) };

var method = new HttpMethod(payload.Method.ToUpper());
var request = new HttpRequestMessage(method, payload.URL);

if (payload.Headers is not null)
{
    foreach (var (key, value) in payload.Headers)
    {
        request.Headers.TryAddWithoutValidation(key, value);
    }
}

if (!string.IsNullOrEmpty(payload.Body) && method != HttpMethod.Get && method != HttpMethod.Head)
{
    request.Content = new StringContent(payload.Body, Encoding.UTF8);
}

var response = await client.SendAsync(request);

var headers = new Dictionary<string, string>();
foreach (var header in response.Headers)
{
    headers[header.Key.ToLower()] = string.Join(", ", header.Value);
}
foreach (var header in response.Content.Headers)
{
    headers[header.Key.ToLower()] = string.Join(", ", header.Value);
}

var body = await response.Content.ReadAsStringAsync();

var result = new HTTPResponse
{
    Status = (int)response.StatusCode,
    Headers = headers,
    Body = body,
};

Console.Write(JsonSerializer.Serialize(result));

record HTTPRequest
{
    [JsonPropertyName("method")]
    public string Method { get; init; } = "GET";

    [JsonPropertyName("url")]
    public string URL { get; init; } = "";

    [JsonPropertyName("headers")]
    public Dictionary<string, string>? Headers { get; init; }

    [JsonPropertyName("body")]
    public string? Body { get; init; }
}

record HTTPResponse
{
    [JsonPropertyName("status")]
    public int Status { get; init; }

    [JsonPropertyName("headers")]
    public Dictionary<string, string> Headers { get; init; } = new();

    [JsonPropertyName("body")]
    public string Body { get; init; } = "";
}
