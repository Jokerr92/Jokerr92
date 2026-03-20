using UnityEngine;
using System.Collections.Generic;

/// <summary>
/// Gere le campus ACC : batiments, quadrants, couleurs.
/// Utilise lors du setup initial pour placer les 16 batiments.
/// </summary>
public class CampusManager : MonoBehaviour
{
    [Header("Quadrant Colors")]
    public Color nordColor = new Color(0.082f, 0.396f, 0.753f);   // #1565c0
    public Color ouestColor = new Color(0.776f, 0.157f, 0.157f);  // #c62828
    public Color estColor = new Color(0.180f, 0.490f, 0.196f);    // #2e7d32
    public Color sudColor = new Color(0.937f, 0.424f, 0f);        // #ef6c00

    [Header("Building Scale")]
    public Vector3 buildingScale = new Vector3(6f, 4f, 6f);

    // Positions des 16 batiments (depuis le spec)
    private readonly Dictionary<string, Vector3> buildingPositions = new Dictionary<string, Vector3>
    {
        // Nord — Executive
        { "bld-atlas",    new Vector3(-8, 0, 30) },
        { "bld-sphinx",   new Vector3(8, 0, 30) },
        { "bld-oracle",   new Vector3(-8, 0, 42) },
        { "bld-sentinel", new Vector3(8, 0, 42) },

        // Ouest — Creatif
        { "bld-prism",  new Vector3(-30, 0, -8) },
        { "bld-echo",   new Vector3(-42, 0, -8) },
        { "bld-muse",   new Vector3(-30, 0, 8) },
        { "bld-pixel",  new Vector3(-42, 0, 8) },

        // Est — Commercial
        { "bld-nexus", new Vector3(30, 0, -8) },
        { "bld-flux",  new Vector3(42, 0, -8) },
        { "bld-link",  new Vector3(30, 0, 8) },
        { "bld-pulse", new Vector3(42, 0, 8) },

        // Sud — Operations
        { "bld-core",  new Vector3(-8, 0, -30) },
        { "bld-data",  new Vector3(8, 0, -30) },
        { "bld-logic", new Vector3(-8, 0, -42) },
        { "bld-grid",  new Vector3(8, 0, -42) },
    };

    /// <summary>
    /// Creer les 16 batiments placeholder (cubes colores par quadrant).
    /// Appele depuis le setup ou via Unity MCP.
    /// </summary>
    public void CreateAllBuildings()
    {
        GameObject parent = new GameObject("Buildings");

        foreach (var kvp in buildingPositions)
        {
            string buildingId = kvp.Key;
            Vector3 position = kvp.Value;
            Color color = GetQuadrantColor(buildingId);

            CreateBuilding(buildingId, position, color, parent.transform);
        }
    }

    private void CreateBuilding(string buildingId, Vector3 position, Color color, Transform parent)
    {
        GameObject building = GameObject.CreatePrimitive(PrimitiveType.Cube);
        building.name = buildingId;
        building.transform.parent = parent;
        building.transform.position = position + Vector3.up * (buildingScale.y / 2f);
        building.transform.localScale = buildingScale;

        // Appliquer la couleur du quadrant
        Renderer renderer = building.GetComponent<Renderer>();
        Material mat = new Material(Shader.Find("Universal Render Pipeline/Lit"));
        mat.color = color;
        renderer.material = mat;
    }

    private Color GetQuadrantColor(string buildingId)
    {
        string agentName = buildingId.Replace("bld-", "");

        switch (agentName)
        {
            case "atlas":
            case "sphinx":
            case "oracle":
            case "sentinel":
                return nordColor;

            case "prism":
            case "echo":
            case "muse":
            case "pixel":
                return ouestColor;

            case "nexus":
            case "flux":
            case "link":
            case "pulse":
                return estColor;

            case "core":
            case "data":
            case "logic":
            case "grid":
                return sudColor;

            default:
                return Color.white;
        }
    }
}
