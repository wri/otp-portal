describe('Observations page', function () {
  beforeEach(function () {
    cy.interceptMapRequests({ loadMap: true });
    cy.visit('/observations');
  })

  it('displays the page', function () {
    cy.contains('Overview by category');
    cy.contains('Observations List');

    // it display observations
    cy.get('.rt-tbody').find('.rt-tr-group', {timeout: 10000}).should('have.length.greaterThan', 1);
  })

  describe('table columns', function () {
    it('adds and removes a column', function () {
      cy.get('.rt-thead').contains('Evidence').should('not.exist');

      cy.get('.c-field').contains('label', 'Evidence').click();
      cy.get('.rt-thead').contains('Evidence');

      cy.get('.c-field').contains('label', 'Evidence').click();
      cy.get('.rt-thead').contains('Evidence').should('not.exist');
    })

    it('opens the location of an observation', function () {
      cy.get('.c-field').contains('label', 'Location').click();

      cy.get('.rt-td.location button').first().click();
      cy.get('.c-map-sub-component').should('exist');
      // the row stays open once the page has settled, and when the columns change
      cy.getMap();
      cy.get('.c-field').contains('label', 'Evidence').click();
      cy.get('.rt-thead').contains('Evidence');
      cy.get('.c-map-sub-component').should('exist');
    })
  });

  describe('map view', function () {
    it('switches between the list and the map', function () {
      cy.contains('.tabs-btn', 'Map View').click();

      cy.get('.c-map-container').should('exist');
      cy.get('.rt-tbody').should('not.exist');

      cy.contains('.tabs-btn', 'Observations List').click();
      cy.get('.rt-tbody').should('exist');
    })

    it('opens a cluster and shows the popup of one of its observations', function () {
      cy.contains('.tabs-btn', 'Map View').click();

      // the seed clusters are small enough to open in place instead of zooming in
      cy.clickMapFeature({ source: 'observations', filter: (f) => f.properties.cluster })
        .then(({ point_count: count }) => {
          cy.getMap().should((map) => {
            expect(map.queryRenderedFeatures({ layers: ['observations-leaves'] })).to.have.length(count);
          });
        });

      cy.clickMapFeature({ layers: ['observations-leaves'] }).then(({ subcategory }) => {
        cy.contains('.c-map-popup .layer-popup--title', subcategory);
      });
    })
  });

  describe('filters', function () {
    it('can filter by producer', function () {
      cy.selectOption('#react-select-operator-input', 'AFRIWOOD', 'AFRIWOOD INDUSTRIES')
      cy.get('.rt-tbody').find('.rt-tr-group').should('have.length.greaterThan', 1);
    })

    it('keeps the filter in the url when leaving the page and coming back', function () {
      cy.selectOption('#react-select-operator-input', 'AFRIWOOD', 'AFRIWOOD INDUSTRIES')
      cy.location('search').should('include', 'filters=');

      cy.get('[data-test-id=nav-producers]').click();
      cy.get('[data-test-id=nav-database]').click();
      cy.location('pathname').should('eq', '/database');
      cy.go('back');

      cy.location('search').should('include', 'filters=');
      cy.get('.react-select__multi-value').should('contain.text', 'AFRIWOOD INDUSTRIES');
      cy.get('.rt-tbody').find('.rt-tr-group', {timeout: 10000}).should('have.length.greaterThan', 1);
    })
  })
});
