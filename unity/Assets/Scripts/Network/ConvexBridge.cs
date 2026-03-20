using UnityEngine;
using System;

/// <summary>
/// Pont entre Unity et Convex via WebSocket.
/// Synchronise les positions des agents et recoit les actions du backend.
/// </summary>
public class ConvexBridge : MonoBehaviour
{
    [Header("Convex Config")]
    public string convexUrl = "";  // A configurer avec l'URL Convex

    [Header("Sync Settings")]
    public float syncInterval = 2f;  // Sync toutes les 2 secondes

    private float syncTimer;

    public static ConvexBridge Instance { get; private set; }

    // Events pour communiquer avec le reste du jeu
    public event Action<string, Vector3> OnAgentPositionUpdate;
    public event Action<string, string> OnAgentStatusUpdate;
    public event Action<string, string, string> OnConversationMessage;
    public event Action<float, int> OnWorldTick;

    void Awake()
    {
        if (Instance == null)
        {
            Instance = this;
            DontDestroyOnLoad(gameObject);
        }
        else
        {
            Destroy(gameObject);
        }
    }

    void Start()
    {
        if (string.IsNullOrEmpty(convexUrl))
        {
            Debug.LogWarning("[ConvexBridge] URL Convex non configuree. Mode hors-ligne.");
            return;
        }

        ConnectToConvex();
    }

    void Update()
    {
        syncTimer += Time.deltaTime;
        if (syncTimer >= syncInterval)
        {
            syncTimer = 0f;
            SyncAgentPositions();
        }
    }

    /// <summary>
    /// Connexion WebSocket a Convex.
    /// </summary>
    private void ConnectToConvex()
    {
        // TODO: Implementer la connexion WebSocket
        // Sera fait en Phase 2 avec le package NativeWebSocket ou Convex Unity SDK
        Debug.Log("[ConvexBridge] Connexion a Convex: " + convexUrl);
    }

    /// <summary>
    /// Envoyer les positions de tous les agents au backend.
    /// </summary>
    private void SyncAgentPositions()
    {
        // TODO: Envoyer les positions via WebSocket
        // Sera implemente en Phase 2
    }

    /// <summary>
    /// Envoyer la position d'un agent specifique.
    /// </summary>
    public void SendAgentPosition(string agentName, Vector3 position)
    {
        OnAgentPositionUpdate?.Invoke(agentName, position);
    }

    /// <summary>
    /// Envoyer un changement de statut d'un agent.
    /// </summary>
    public void SendAgentStatus(string agentName, string status)
    {
        OnAgentStatusUpdate?.Invoke(agentName, status);
    }
}
