import React, { useState, useEffect, useCallback } from "react";
import { fetchCategories, createCategory } from "../services/api";
import { Category } from "../types";
import { Modal, Button } from "../vibes";
import { TextField } from "../vibes";
import { COLORS } from "../constants/colors";

const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchCategories();
      setCategories(data);
    } catch (err) {
      console.error("Error fetching categories:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleAddCategory = async () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setError("Category name is required");
      return;
    }

    try {
      setIsSubmitting(true);
      await createCategory(trimmed);
      setNewCategoryName("");
      setError("");
      setIsModalOpen(false);
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create category");
    } finally {
      setIsSubmitting(false);
    }
  };

  const pageStyle: React.CSSProperties = {
    padding: "48px 64px",
    minHeight: "100vh",
    background: COLORS.secondary.s01,
  };

  const headerStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "32px",
  };

  const titleStyle: React.CSSProperties = {
    fontSize: "40px",
    fontWeight: 700,
    color: COLORS.secondary.s10,
    margin: 0,
  };

  const listStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  };

  const cardStyle: React.CSSProperties = {
    padding: "16px 24px",
    background: COLORS.background.main,
    borderRadius: "12px",
    border: `1px solid ${COLORS.secondary.s04}`,
    display: "flex",
    alignItems: "center",
    gap: "16px",
    fontSize: "18px",
    fontWeight: 500,
    color: COLORS.secondary.s10,
  };

  const iconStyle: React.CSSProperties = {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    background: COLORS.primary.p01,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
    color: COLORS.primary.p09,
    fontWeight: 600,
    flexShrink: 0,
  };

  const loadingStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "48px",
    fontSize: "18px",
    color: COLORS.secondary.s08,
  };

  const emptyStyle: React.CSSProperties = {
    textAlign: "center",
    padding: "48px",
    fontSize: "18px",
    color: COLORS.secondary.s08,
  };

  return (
    <div style={pageStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}>Categories</h1>
        <Button variant="primary" onClick={() => setIsModalOpen(true)}>
          Add Category
        </Button>
      </div>

      {loading ? (
        <div style={loadingStyle}>Loading...</div>
      ) : categories.length === 0 ? (
        <div style={emptyStyle}>
          No categories yet. Click "Add Category" to create one.
        </div>
      ) : (
        <div style={listStyle}>
          {categories.map((category, index) => (
            <div key={category.id} style={cardStyle}>
              <span style={iconStyle}>{String.fromCharCode(65 + (index % 26))}</span>
              <span>{category.name}</span>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setNewCategoryName("");
          setError("");
        }}
        title="Add New Category"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <TextField
            label="Category Name"
            type="text"
            placeholder="Enter category name"
            value={newCategoryName}
            onChange={(e) => {
              setNewCategoryName(e.target.value);
              if (error) setError("");
            }}
            error={error}
            fullWidth
            required
          />
          <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
            <Button
              variant="primary"
              onClick={handleAddCategory}
              disabled={isSubmitting}
              fullWidth
            >
              {isSubmitting ? "Creating..." : "Create Category"}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setIsModalOpen(false);
                setNewCategoryName("");
                setError("");
              }}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CategoriesPage;
