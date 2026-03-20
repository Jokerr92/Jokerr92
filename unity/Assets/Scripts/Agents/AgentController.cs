using UnityEngine;
using UnityEngine.AI;

/// <summary>
/// Controleur principal d'un agent IA dans le campus ACC.
/// Gere le mouvement (NavMesh), les animations et l'etat de l'agent.
/// </summary>
[RequireComponent(typeof(NavMeshAgent))]
public class AgentController : MonoBehaviour
{
    [Header("Identity")]
    public string agentName;
    public string role;
    public string quadrant;
    public string buildingId;

    [Header("State")]
    public AgentStatus status = AgentStatus.Idle;
    public float energy = 100f;
    public string mood = "neutral";

    [Header("Movement")]
    public float walkSpeed = 3.5f;
    public float runSpeed = 6f;

    private NavMeshAgent navAgent;
    private Animator animator;
    private Vector3 homePosition;

    // Hashes des parametres Animator pour la performance
    private static readonly int SpeedHash = Animator.StringToHash("Speed");
    private static readonly int IsWorkingHash = Animator.StringToHash("IsWorking");
    private static readonly int IsTalkingHash = Animator.StringToHash("IsTalking");
    private static readonly int IsThinkingHash = Animator.StringToHash("IsThinking");

    public enum AgentStatus
    {
        Idle,
        Walking,
        Working,
        Talking,
        Thinking
    }

    void Awake()
    {
        navAgent = GetComponent<NavMeshAgent>();
        animator = GetComponentInChildren<Animator>();
        homePosition = transform.position;
    }

    void Start()
    {
        navAgent.speed = walkSpeed;
        navAgent.stoppingDistance = 0.5f;
    }

    void Update()
    {
        UpdateAnimator();
        CheckArrival();
    }

    /// <summary>
    /// Deplacer l'agent vers une destination.
    /// </summary>
    public void MoveTo(Vector3 destination)
    {
        navAgent.SetDestination(destination);
        status = AgentStatus.Walking;
    }

    /// <summary>
    /// Renvoyer l'agent a son batiment.
    /// </summary>
    public void ReturnHome()
    {
        MoveTo(homePosition);
    }

    /// <summary>
    /// Definir le statut de l'agent.
    /// </summary>
    public void SetStatus(AgentStatus newStatus)
    {
        status = newStatus;

        if (newStatus != AgentStatus.Walking)
        {
            navAgent.ResetPath();
        }
    }

    /// <summary>
    /// Mettre a jour les parametres de l'Animator selon l'etat.
    /// </summary>
    private void UpdateAnimator()
    {
        if (animator == null) return;

        float speed = navAgent.velocity.magnitude;
        animator.SetFloat(SpeedHash, speed);
        animator.SetBool(IsWorkingHash, status == AgentStatus.Working);
        animator.SetBool(IsTalkingHash, status == AgentStatus.Talking);
        animator.SetBool(IsThinkingHash, status == AgentStatus.Thinking);
    }

    /// <summary>
    /// Verifier si l'agent est arrive a destination.
    /// </summary>
    private void CheckArrival()
    {
        if (status != AgentStatus.Walking) return;
        if (navAgent.pathPending) return;

        if (navAgent.remainingDistance <= navAgent.stoppingDistance)
        {
            status = AgentStatus.Idle;
        }
    }
}
