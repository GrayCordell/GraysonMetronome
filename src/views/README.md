# Views

The project comprises multiple views, each representing a distinct visual area and corresponding to a specific aspect of the project. These views serve as the main pages loaded in the router-view and essentially function as standalone pages.

A view can be thought of as a complete page that the user interacts with. The state is typically provided at this level and passed down to its children. Views are usually associated with routes, meaning each view corresponds to a specific URL path in the application. See router/routes.js.

Alternatively, you can use Pinia to manage state globally across all components, but for reuse and clarity, it's often better to keep state management at the view level when possible, and simply prop drill. Alternativly use provide/inject for deeply nested components. This is simply an opinion though, many projects just directly utlize Pinia at all levels.
