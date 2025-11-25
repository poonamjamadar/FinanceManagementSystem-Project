import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Profile from "./Profile";


jest.mock("./EditProfile", () => {
  return function DummyEditProfile({ onClose }) {
    return (
      <div data-testid="edit-modal">
        <button onClick={onClose}>Close</button>
        <div>Edit Profile Modal</div>
      </div>
    );
  };
});

describe("Profile component", () => {
  const sampleProfile = {
    name: "BanuHarshini",
    email: "banumanager@Abstract.com",
    phone: "+91-9876543210",
    address: "1 Manager Lane",
    managerId: "MGR-67890",
    department: "Management",
    region: "India",
    currency: "INR",
    teamSize: 8,
  };

  let originalFetch;

  beforeAll(() => {
    originalFetch = global.fetch;
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  test("shows loading state, then renders profile data after successful fetch", async () => {
    
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(sampleProfile),
      })
    );

    
    const { container } = render(<Profile />);

    
    expect(screen.getByText(/Loading profile.../i)).toBeInTheDocument();

    
    await waitFor(() => expect(screen.getByText(sampleProfile.name)).toBeInTheDocument());

    
    expect(screen.getByText(sampleProfile.email)).toBeInTheDocument();
    expect(screen.getByText(sampleProfile.phone)).toBeInTheDocument();
    expect(screen.getByText(sampleProfile.address)).toBeInTheDocument();
    expect(screen.getByText(sampleProfile.managerId)).toBeInTheDocument();
    expect(screen.getByText(sampleProfile.department)).toBeInTheDocument();

    
    const headerRoleEl = container.querySelector(".profile-role");
    expect(headerRoleEl).toBeInTheDocument();
    expect(headerRoleEl).toHaveTextContent("Manager");

    expect(screen.getByText(String(sampleProfile.teamSize))).toBeInTheDocument();

    
    expect(screen.getByRole("button", { name: /✎ Edit Profile/i })).toBeInTheDocument();

    
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch.mock.calls[0][0]).toMatch(/\/api\/manager\/profile/);
  });

  test("shows error message when fetch returns non-OK response", async () => {
    
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: false,
        status: 500,
        statusText: "Internal Server Error",
        text: () => Promise.resolve("<html>server error</html>"),
      })
    );

    render(<Profile />);

    
    await waitFor(() =>
      expect(screen.getByText(/Error loading profile:/i)).toBeInTheDocument()
    );

    
    expect(screen.getByText(/500 Internal Server Error/i)).toBeInTheDocument();
  });

  test("shows error message when fetch rejects (network error)", async () => {
    global.fetch = jest.fn(() => Promise.reject(new Error("Network failure")));

    render(<Profile />);

    await waitFor(() =>
      expect(screen.getByText(/Error loading profile:/i)).toBeInTheDocument()
    );

    expect(screen.getByText(/Network failure/i)).toBeInTheDocument();
  });

  test("opens EditProfileModal when Edit Profile button is clicked and closes it", async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(sampleProfile),
      })
    );

    render(<Profile />);
    const user = userEvent.setup();

    
    await waitFor(() => expect(screen.getByText(sampleProfile.name)).toBeInTheDocument());

    
    const editBtn = screen.getByRole("button", { name: /✎ Edit Profile/i });
    await user.click(editBtn);

    
    const modal = screen.getByTestId("edit-modal");
    expect(modal).toBeInTheDocument();
    expect(screen.getByText(/Edit Profile Modal/i)).toBeInTheDocument();

    
    const closeBtn = screen.getByRole("button", { name: /Close/i });
    await user.click(closeBtn);

    
    await waitFor(() => expect(screen.queryByTestId("edit-modal")).not.toBeInTheDocument());
  });
});
