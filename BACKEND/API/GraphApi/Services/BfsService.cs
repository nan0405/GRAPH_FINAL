using GraphApi.Models;
using System;
using System.Collections.Generic;
using System.Linq;

namespace GraphApi.Services;

public class BfsService
{
    private readonly Dictionary<Guid, GraphRequest> _graphs = new();

    public void CreateGraphWithId(Guid id, GraphRequest request) => _graphs[id] = request;

    public Guid CreateGraph(GraphRequest request)
    {
        var id = Guid.NewGuid();
        _graphs[id] = request;
        return id;
    }

    private List<StepDto> _steps = new();
    private HashSet<string> _visited = new(); // Close: đánh dấu ngay khi enqueue
    private Queue<string> _queue = new(); // Open: BFS dùng Queue (FIFO)
    private Dictionary<string, string> _parent = new();
    private List<Edge> _activeEdges = new(); // H: cạnh đang được kiểm tra
    private List<string> _traversalOrder = new();
    private List<Edge> _allEdges = new();
    private string _startNode = "";
    private int _step = 0;

    public List<StepDto> Run(Guid id, string start)
    {
        if (!_graphs.TryGetValue(id, out var graph))
            throw new InvalidOperationException("Graph not found");

        InitializeState(graph, start);
        RecordInitialization(start);

        while (_queue.Count > 0)
        {
            _step++;
            ProcessNode(_queue.Dequeue());
        }

        RecordFinalStep();
        return _steps;
    }

    private void InitializeState(GraphRequest graph, string start)
    {
        _steps = new();
        _visited = new();
        _queue = new();
        _parent = new();
        _activeEdges = new();
        _traversalOrder = new();
        _allEdges = graph.Edges.ToList();
        _startNode = start;
        _step = 1;

        foreach (var node in graph.Nodes) _parent[node] = "None";

        _queue.Enqueue(start);
    }

    private Dictionary<string, List<string>> BuildAdjacencyList()
    {
        var adj = _parent.Keys.ToDictionary(n => n, _ => new List<string>());

        foreach (var edge in _allEdges)
        {
            adj.TryAdd(edge.From, new());
            adj.TryAdd(edge.To, new());

            if (!adj[edge.From].Contains(edge.To)) adj[edge.From].Add(edge.To);
            if (!adj[edge.To].Contains(edge.From)) adj[edge.To].Add(edge.From);
        }

        return adj;
    }

    /// <summary>
    /// Core BFS step: dequeue → ghi nhận thứ tự → mở rộng neighbor.
    /// Khác DFS: không cần kiểm tra visited khi dequeue
    /// vì đã đảm bảo lúc enqueue.
    /// </summary>
    private void ProcessNode(string node)
{
    int subStep = 1;

    RecordDequeue(node, ref subStep);

    // 2.2: nếu x ∉ L
    RecordCheck(node, ref subStep);

    if (!_visited.Contains(node))
    {
        _visited.Add(node);
        _traversalOrder.Add(node);
        RecordVisit(node, ref subStep);

        // 2.3: nếu đủ thì break
        if (_visited.Count == _parent.Count)
        {
            RecordBreak(ref subStep);
            return;
        }

        ExpandNeighbors(node, ref subStep);
    }
}

    /// <summary>
    /// Refresh active edges (H), announce neighbor list,
    /// then enqueue eligible (unvisited) neighbors.
    /// BFS: duyệt theo thứ tự tự nhiên — Queue FIFO tự đảm bảo thứ tự lớp,
    /// không cần reverse như DFS.
    /// </summary>
    private void ExpandNeighbors(string node, ref int subStep)
    {
        var adj = BuildAdjacencyList();
        var neighbors = adj.ContainsKey(node) ? adj[node] : new List<string>();

        // ❌ Loại bỏ đỉnh cha khỏi danh sách xét (như DFS)
        if (_parent[node] != "None")
            neighbors = neighbors.Where(n => n != _parent[node]).ToList();

        // Refresh H: chỉ các cạnh đến đỉnh chưa thăm
        _activeEdges = neighbors
            .Where(nb => !_visited.Contains(nb))
            .Select(nb => _allEdges.FirstOrDefault(e =>
                (e.From == node && e.To == nb) || (e.From == nb && e.To == node)))
            .Where(e => e != null)
            .Select(e => new Edge { From = node, To = e!.From == node ? e.To : e.From, Weight = e!.Weight })
            .ToList();

        // Không còn đỉnh kề nào chưa thăm → dead end (theo lớp)
        if (_activeEdges.Count == 0)
        {
            RecordStep($"{_step}.{subStep++}",
                pseudo: $"'{node}' không còn đỉnh kề chưa thăm → Tiếp tục lấy đỉnh tiếp theo trong Open",
                explain: $"Đỉnh '{node}' đã được mở rộng hoàn toàn " +
                         $"tất cả các đỉnh kề hoặc đã được thăm hoặc đã ở trong Open. " +
                         $"BFS sẽ lấy đỉnh tiếp theo ra khỏi đầu hàng đợi để tiếp tục duyệt theo lớp.");
            return;
        }

        RecordNeighborList(node, neighbors, ref subStep);

        // BFS: không reverse — Queue FIFO tự đảm bảo thứ tự đúng
        foreach (var neighbor in neighbors)
        {
            RecordConsiderNeighbor(node, neighbor, ref subStep);

            if (_visited.Contains(neighbor) || _queue.Contains(neighbor))
                RecordSkipAlreadyVisited(neighbor, ref subStep);
            else
                EnqueueNeighbor(node, neighbor, ref subStep);
        }
    }

    private void EnqueueNeighbor(string from, string neighbor, ref int subStep)
    {
        _parent[neighbor] = from;
        _queue.Enqueue(neighbor);

        RecordStep($"{_step}.{subStep++}",
            pseudo: $"Thêm {neighbor} vào Q, Pre[{neighbor}] = {from}",
            explain: $"Đỉnh '{neighbor}' chưa được duyệt nên được thêm vào hàng đợi Q. " +
                    $"Đồng thời gán Pre[{neighbor}] = {from} để lưu đường đi.",
            highlight: new HighlightDto
            {
                Nodes = new List<string> { neighbor },
                Edges = new List<string> { $"{from}-{neighbor}" }
            });
    }

    private void RecordBreak(ref int subStep) =>
    RecordStep($"{_step}.{subStep++}",
        pseudo: $"2.3: L đã chứa đủ các đỉnh → dừng",
        explain: $"Tất cả các đỉnh đã được duyệt, kết thúc thuật toán.");

    private void RecordInitialization(string start)
    {
        RecordStep($"{_step}.1",
        pseudo: $"Bước 1: L = [ ], Q = [{start}], Pre[{start}] = None",
        explain: $"Khởi tạo danh sách L rỗng để lưu các đỉnh đã duyệt. " +
                 $"Hàng đợi Q ban đầu chứa đỉnh bắt đầu '{start}'. " +
                 $"Mảng Pre dùng để lưu cha của mỗi đỉnh, ban đầu chưa có.",
            highlight: new HighlightDto { Nodes = new List<string> { start } });

        RecordStep($"{_step}.2",
        pseudo: $"Bước 2: while Q ≠ rỗng",
        explain: $"Lặp cho đến khi hàng đợi Q rỗng.");
    }

    private void RecordDequeue(string node, ref int subStep) =>
        RecordStep($"{_step}.{subStep++}",
            pseudo: $"2.1: x = get(Q) = {node}",
            explain: $"Lấy đỉnh '{node}' ra khỏi đầu hàng đợi Q (FIFO).",
            highlight: new HighlightDto { Nodes = new List<string> { node } });

    private void RecordCheck(string node, ref int subStep) =>
    RecordStep($"{_step}.{subStep++}",
        pseudo: $"2.2: nếu {node} ∉ L",
        explain: $"Kiểm tra xem đỉnh '{node}' đã được duyệt chưa.");

    private void RecordVisit(string node, ref int subStep)
{
    var parentEdge = _parent.TryGetValue(node, out var p) && p != "None"
        ? new List<string> { $"{p}-{node}" }
        : new List<string>();

    RecordStep($"{_step}.{subStep++}",
        pseudo: $"Duyệt {node}: thêm {node} vào L",
        explain: $"Đỉnh '{node}' chưa được duyệt nên thêm vào danh sách L.",
        highlight: new HighlightDto
        {
            Nodes = new List<string> { node },
            Edges = parentEdge
        });
}

    private void RecordNeighborList(string node, List<string> neighbors, ref int subStep) =>
    RecordStep($"{_step}.{subStep++}",
        pseudo: $"Xét các đỉnh y kề {node} chưa duyệt",
        explain: $"Xét các đỉnh kề của '{node}' để đưa vào hàng đợi Q.",
        highlight: new HighlightDto
        {
            Nodes = neighbors,
            Edges = _activeEdges.Select(e => $"{e.From}-{e.To}").ToList()
        });

    private void RecordConsiderNeighbor(string from, string neighbor, ref int subStep) =>
        RecordStep($"{_step}.{subStep++}",
            pseudo: $"Xét đỉnh kề '{neighbor}' của '{from}'",
        explain: $"Kiểm tra đỉnh '{neighbor}' đã được duyệt hay chưa.",
            highlight: new HighlightDto
            {
                Nodes = new List<string> { neighbor },
                Edges = new List<string> { $"{from}-{neighbor}" }
            });

    private void RecordSkipAlreadyVisited(string neighbor, ref int subStep) =>
        RecordStep($"{_step}.{subStep++}",
            pseudo: $"'{neighbor}' ∈ L → Bỏ qua",
            explain: $"Đỉnh '{neighbor}' đã được duyệt nên không thêm lại vào Q.",
            highlight: new HighlightDto { Nodes = new List<string> { neighbor } });

    private void RecordSetParent(string from, string neighbor, ref int subStep) =>
        RecordStep($"{_step}.{subStep++}",
            pseudo: $"Parent['{neighbor}'] := '{from}'",
            explain: $"Ghi nhận '{from}' là đỉnh cha của '{neighbor}'. " +
                     $"Mảng Parent trong BFS không chỉ lưu cây duyệt — " +
                     $"nó còn lưu cây đường đi ngắn nhất tính theo số cạnh, " +
                     $"vì BFS luôn tiếp cận một đỉnh lần đầu tiên qua con đường có ít bước nhất.",
            highlight: new HighlightDto
            {
                Nodes = new List<string> { neighbor },
                Edges = new List<string> { $"{from}-{neighbor}" }
            });

    // private void RecordMarkVisited(string neighbor, ref int subStep)
    // {
    //     var parentEdge = _parent.TryGetValue(neighbor, out var p) && p != "None"
    //         ? new List<string> { $"{p}-{neighbor}" }
    //         : new List<string>();

    //     RecordStep($"{_step}.{subStep++}",
    //         pseudo: $"Close.Add('{neighbor}')",
    //         explain: $"Đánh dấu '{neighbor}' vào Close NGAY BÂY GIỜ — trước khi enqueue. " +
    //                  $"Đây là quy tắc vàng của BFS: nếu chỉ đánh dấu khi dequeue, " +
    //                  $"một đỉnh có thể bị enqueue nhiều lần bởi các đỉnh kề khác nhau trong cùng lớp, " +
    //                  $"dẫn đến xử lý trùng lặp và kết quả sai. " +
    //                  $"Đánh dấu sớm khi enqueue là cách duy nhất đảm bảo mỗi đỉnh chỉ được xử lý đúng một lần.",
    //         highlight: new HighlightDto
    //         {
    //             Nodes = new List<string> { neighbor },
    //             Edges = parentEdge
    //         });
    // }

    private void RecordMarkVisited(string node, ref int subStep)
    {
        var parentEdge = _parent.TryGetValue(node, out var p) && p != "None"
            ? new List<string> { $"{p}-{node}" }
            : new List<string>();

        RecordStep($"{_step}.{subStep++}",
            pseudo: $"Close.Add('{node}')",
            explain: $"Đỉnh '{node}' vừa được lấy ra khỏi Open và chính thức được đưa vào Close. " +
                     $"Từ thời điểm này, '{node}' được xem là đã xử lý xong và sẽ không bao giờ được xử lý lại. " +
                     $"Đây là cách đánh dấu visited theo kiểu 'mark when dequeue'.",
            highlight: new HighlightDto
            {
                Nodes = new List<string> { node },
                Edges = parentEdge
            });
    }


    private void RecordEnqueue(string neighbor, ref int subStep)
    {
        var parentEdge = _parent.TryGetValue(neighbor, out var p) && p != "None"
            ? new List<string> { $"{p}-{neighbor}" }
            : new List<string>();

        RecordStep($"{_step}.{subStep++}",
            pseudo: $"Enqueue '{neighbor}' vào Open",
            explain: $"Đẩy '{neighbor}' vào cuối hàng đợi Open.",
            highlight: new HighlightDto
            {
                Nodes = new List<string> { neighbor },
                Edges = parentEdge
            });
    }
    private void RecordFinalStep() =>
        RecordStep($"{_step + 1}",
            pseudo: $"Bước 3: Xuất danh sách L = [{string.Join(", ", _traversalOrder)}]",
            explain: $"Thuật toán BFS hoàn tất. Danh sách L là thứ tự duyệt theo chiều rộng.",
            highlight: new HighlightDto
            {
                Nodes = _visited.ToList(),
                Edges = BuildAcceptedEdges(_parent)
            },
            acceptedNodes: _visited.ToList(),
            acceptedEdges: BuildAcceptedEdges(_parent));

    // ──────────────────────────────────────────────
    // Core step assembler — single point of StepDto creation
    // ──────────────────────────────────────────────
    private void RecordStep(
        string stepId,
        string pseudo,
        string explain,
        HighlightDto? highlight = null,
        List<string>? acceptedNodes = null,
        List<string>? acceptedEdges = null)
    {
        _steps.Add(new StepDto
        {
            Step = stepId,
            Pseudo = pseudo,
            Explain = explain,
            Color = "",
            VoiceUrl = null,
            Highlight = highlight ?? new HighlightDto(),
            AcceptedNodes = acceptedNodes ?? BuildAcceptedNodes(_parent, _startNode),
            AcceptedEdges = acceptedEdges ?? BuildAcceptedEdges(_parent),
            StateT = FormatVisited(_visited),
            StateQ = FormatQueue(_queue),
            StateH = FormatEdgeList(_activeEdges),
            StateDist = "",
            StatePre = FormatParent(_parent)
        });
    }

    // ============================================================
    //  LAYER 3 — STATE FORMATTING
    // ============================================================

    private List<string> BuildAcceptedEdges(Dictionary<string, string> parent) =>
        parent
            .Where(kv => !string.IsNullOrEmpty(kv.Value) && kv.Value != "None")
            .Select(kv => $"{kv.Value}-{kv.Key}")
            .ToList();

    private List<string> BuildAcceptedNodes(Dictionary<string, string> parent, string start)
    {
        var nodes = new HashSet<string> { start };
        foreach (var kv in parent.Where(kv => kv.Value != "None"))
        {
            nodes.Add(kv.Key);
            nodes.Add(kv.Value);
        }
        return nodes.ToList();
    }

    private string FormatVisited(HashSet<string> visited)
        => "{" + string.Join(" → ", visited) + "}";

    // Trái = đầu Queue (sắp dequeue), phải = cuối Queue (mới enqueue)
    private string FormatQueue(Queue<string> queue)
        => "[" + string.Join(", ", queue) + "]";

    private string FormatEdgeList(List<Edge> edges)
        => "[" + string.Join(", ", edges.Select(e => $"{e.From}-{e.To}")) + "]";

    private string FormatParent(Dictionary<string, string> parent)
        => string.Join(", ", parent.Select(kv => $"{kv.Key}:{kv.Value}"));
}