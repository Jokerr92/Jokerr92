using UnityEngine;

/// <summary>
/// Camera isometrique style Two Point Hospital.
/// Angle verrouille (45° Y, 35.264° X), 3 niveaux de zoom.
/// </summary>
public class IsometricCamera : MonoBehaviour
{
    [Header("Target")]
    public Transform target;

    [Header("Zoom Levels")]
    public float[] zoomLevels = { 15f, 25f, 40f };
    private int currentZoomIndex = 1;

    [Header("Movement")]
    public float panSpeed = 20f;
    public float smoothSpeed = 5f;

    [Header("Isometric Angles")]
    public float rotationY = 45f;
    public float rotationX = 35.264f;

    private Vector3 targetPosition;
    private float currentZoom;

    void Start()
    {
        currentZoom = zoomLevels[currentZoomIndex];
        targetPosition = target != null ? target.position : Vector3.zero;

        // Verrouiller la rotation isometrique
        transform.rotation = Quaternion.Euler(rotationX, rotationY, 0f);
    }

    void Update()
    {
        HandleInput();
        UpdatePosition();
    }

    void HandleInput()
    {
        // Pan avec WASD ou fleches
        float h = Input.GetAxis("Horizontal");
        float v = Input.GetAxis("Vertical");

        if (h != 0 || v != 0)
        {
            // Mouvement relatif a la rotation de la camera
            Vector3 forward = Quaternion.Euler(0, rotationY, 0) * Vector3.forward;
            Vector3 right = Quaternion.Euler(0, rotationY, 0) * Vector3.right;
            targetPosition += (forward * v + right * h) * panSpeed * Time.deltaTime;
        }

        // Zoom avec molette souris
        float scroll = Input.GetAxis("Mouse ScrollWheel");
        if (scroll > 0f && currentZoomIndex > 0)
        {
            currentZoomIndex--;
            currentZoom = zoomLevels[currentZoomIndex];
        }
        else if (scroll < 0f && currentZoomIndex < zoomLevels.Length - 1)
        {
            currentZoomIndex++;
            currentZoom = zoomLevels[currentZoomIndex];
        }
    }

    void UpdatePosition()
    {
        // Calculer la position de la camera en isometrique
        Vector3 offset = Quaternion.Euler(rotationX, rotationY, 0f) * (Vector3.back * currentZoom);
        Vector3 desiredPosition = targetPosition + offset;

        // Mouvement fluide
        transform.position = Vector3.Lerp(transform.position, desiredPosition, smoothSpeed * Time.deltaTime);
    }

    /// <summary>
    /// Centrer la camera sur une position.
    /// </summary>
    public void FocusOn(Vector3 position)
    {
        targetPosition = position;
    }

    /// <summary>
    /// Centrer la camera sur un agent.
    /// </summary>
    public void FocusOnAgent(Transform agentTransform)
    {
        target = agentTransform;
        targetPosition = agentTransform.position;
    }
}
