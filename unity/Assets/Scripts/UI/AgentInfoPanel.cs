using UnityEngine;
using UnityEngine.UI;
using TMPro;

/// <summary>
/// Panel d'information d'un agent (affiche quand on clique sur un agent).
/// </summary>
public class AgentInfoPanel : MonoBehaviour
{
    [Header("UI Elements")]
    public TextMeshProUGUI nameText;
    public TextMeshProUGUI roleText;
    public TextMeshProUGUI statusText;
    public TextMeshProUGUI moodText;
    public Slider energySlider;
    public TextMeshProUGUI actionText;
    public GameObject panel;

    private AgentController currentAgent;

    void Start()
    {
        Hide();
    }

    void Update()
    {
        if (currentAgent != null)
        {
            UpdateInfo();
        }

        // Clic pour selectionner un agent
        if (Input.GetMouseButtonDown(0))
        {
            Ray ray = Camera.main.ScreenPointToRay(Input.mousePosition);
            if (Physics.Raycast(ray, out RaycastHit hit, 100f))
            {
                AgentController agent = hit.collider.GetComponentInParent<AgentController>();
                if (agent != null)
                {
                    ShowAgent(agent);
                }
            }
        }

        // Echap pour fermer
        if (Input.GetKeyDown(KeyCode.Escape))
        {
            Hide();
        }
    }

    public void ShowAgent(AgentController agent)
    {
        currentAgent = agent;
        panel.SetActive(true);
        UpdateInfo();
    }

    public void Hide()
    {
        currentAgent = null;
        panel.SetActive(false);
    }

    private void UpdateInfo()
    {
        if (nameText != null) nameText.text = currentAgent.agentName;
        if (roleText != null) roleText.text = currentAgent.role;
        if (statusText != null) statusText.text = currentAgent.status.ToString();
        if (moodText != null) moodText.text = currentAgent.mood;
        if (energySlider != null) energySlider.value = currentAgent.energy / 100f;
    }
}
